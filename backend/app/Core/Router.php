<?php

declare(strict_types=1);

namespace Craftora\Core;

use Closure;

class Router
{
    private array $routes = [];
    private array $groupStack = [];
    private Container $container;

    public function __construct(Container $container)
    {
        $this->container = $container;
    }

    public function get(string $path, array|Closure $handler, array $middleware = []): self
    {
        return $this->addRoute('GET', $path, $handler, $middleware);
    }

    public function post(string $path, array|Closure $handler, array $middleware = []): self
    {
        return $this->addRoute('POST', $path, $handler, $middleware);
    }

    public function patch(string $path, array|Closure $handler, array $middleware = []): self
    {
        return $this->addRoute('PATCH', $path, $handler, $middleware);
    }

    public function put(string $path, array|Closure $handler, array $middleware = []): self
    {
        return $this->addRoute('PUT', $path, $handler, $middleware);
    }

    public function delete(string $path, array|Closure $handler, array $middleware = []): self
    {
        return $this->addRoute('DELETE', $path, $handler, $middleware);
    }

    public function options(string $path, array|Closure $handler, array $middleware = []): self
    {
        return $this->addRoute('OPTIONS', $path, $handler, $middleware);
    }

    public function group(array $attributes, callable $callback): void
    {
        $this->groupStack[] = $attributes;
        $callback($this);
        array_pop($this->groupStack);
    }

    private function addRoute(string $method, string $path, array|Closure $handler, array $middleware = []): self
    {
        $prefix = '';
        $groupMiddleware = [];

        foreach ($this->groupStack as $group) {
            if (isset($group['prefix'])) {
                $prefix .= '/' . trim($group['prefix'], '/');
            }
            if (isset($group['middleware'])) {
                $groupMiddleware = array_merge($groupMiddleware, (array) $group['middleware']);
            }
        }

        $fullPath = rtrim($prefix . '/' . ltrim($path, '/'), '/');
        if ($fullPath === '') {
            $fullPath = '/';
        }

        $allMiddleware = array_merge($groupMiddleware, $middleware);

        // Analyze path: is it static or does it contain parameters?
        $hasParams = str_contains($fullPath, '{');
        $pattern = $this->compileRoutePattern($fullPath);

        $this->routes[] = [
            'method' => strtoupper($method),
            'path' => $fullPath,
            'pattern' => $pattern,
            'hasParams' => $hasParams,
            'handler' => $handler,
            'middleware' => $allMiddleware,
        ];

        return $this;
    }

    private function compileRoutePattern(string $path): string
    {
        // Replace {param:regex} or {param} with regex capture groups
        $pattern = preg_replace_callback('/\{([a-zA-Z0-9_]+)(?::([^\}]+))?\}/', function ($matches) {
            $paramName = $matches[1];
            $customRegex = $matches[2] ?? '[^/]+';
            return "(?P<{$paramName}>{$customRegex})";
        }, $path);

        return '#^' . $pattern . '$#';
    }

    public function dispatch(Request $request): Response
    {
        $requestMethod = $request->getMethod();
        $requestPath = rtrim($request->getPath(), '/');
        if ($requestPath === '') {
            $requestPath = '/';
        }

        // Sort routes: static routes first, then dynamic parameter routes
        // This ensures /products/featured always matches before /products/{slug}
        $candidateRoutes = [];
        foreach ($this->routes as $route) {
            if ($route['method'] === $requestMethod || $requestMethod === 'OPTIONS') {
                $candidateRoutes[] = $route;
            }
        }

        usort($candidateRoutes, function ($a, $b) {
            if ($a['hasParams'] === $b['hasParams']) {
                return strlen($b['path']) <=> strlen($a['path']);
            }
            return $a['hasParams'] ? 1 : -1;
        });

        foreach ($candidateRoutes as $route) {
            if (preg_match($route['pattern'], $requestPath, $matches)) {
                $params = [];
                foreach ($matches as $key => $value) {
                    if (is_string($key)) {
                        $params[$key] = $value;
                    }
                }

                return $this->runRoutePipeline($route, $request, $params);
            }
        }

        return Response::error("Route [{$requestMethod} {$requestPath}] not found.", 'ROUTE_NOT_FOUND', 404, null, $request->getRequestId());
    }

    private function runRoutePipeline(array $route, Request $request, array $params): Response
    {
        $middlewareStack = $route['middleware'];
        $handler = $route['handler'];

        $destination = function (Request $req) use ($handler, $params) {
            if ($handler instanceof Closure) {
                return $handler($req, $params);
            }

            [$controllerClass, $method] = $handler;
            $controller = $this->container->make($controllerClass);
            return $controller->{$method}($req, $params);
        };

        $pipeline = array_reduce(
            array_reverse($middlewareStack),
            function ($next, $middlewareClass) {
                return function (Request $req) use ($next, $middlewareClass) {
                    $middleware = $this->container->make($middlewareClass);
                    return $middleware->handle($req, $next);
                };
            },
            $destination
        );

        return $pipeline($request);
    }
}
