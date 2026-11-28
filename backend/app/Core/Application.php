<?php

declare(strict_types=1);

namespace Craftora\Core;

use Craftora\Exceptions\AppException;
use Craftora\Exceptions\ValidationException;
use Craftora\Middleware\CorsMiddleware;
use Throwable;

class Application
{
    private string $basePath;
    private Container $container;
    private Router $router;
    private array $globalMiddleware = [];

    public function __construct(string $basePath)
    {
        $this->basePath = rtrim($basePath, '/\\');
        $this->container = Container::getInstance();
        $this->router = new Router($this->container);

        $this->registerCoreBindings();
        $this->registerErrorHandlers();
        $this->loadGlobalMiddleware();
        $this->loadRoutes();
    }

    private function registerCoreBindings(): void
    {
        $this->container->instance(self::class, $this);
        $this->container->instance(Container::class, $this->container);
        $this->container->instance(Router::class, $this->router);
    }

    private function registerErrorHandlers(): void
    {
        error_reporting(E_ALL & ~E_DEPRECATED & ~E_USER_DEPRECATED);

        set_error_handler(function (int $level, string $message, string $file = '', int $line = 0) {
            if (!(error_reporting() & $level)) {
                return false;
            }
            if ($level === E_DEPRECATED || $level === E_USER_DEPRECATED) {
                return false;
            }
            throw new \ErrorException($message, 0, $level, $file, $line);
        });
    }

    private function loadGlobalMiddleware(): void
    {
        // Global preflight CORS handling
        $this->globalMiddleware[] = CorsMiddleware::class;
    }

    private function loadRoutes(): void
    {
        $routesFile = $this->basePath . '/routes/api.php';
        if (file_exists($routesFile)) {
            $router = $this->router;
            require $routesFile;
        }
    }

    public function getContainer(): Container
    {
        return $this->container;
    }

    public function getRouter(): Router
    {
        return $this->router;
    }

    public function getBasePath(): string
    {
        return $this->basePath;
    }

    public function handle(Request $request): Response
    {
        try {
            // Run global middleware pipeline
            $destination = function (Request $req) {
                return $this->router->dispatch($req);
            };

            $pipeline = array_reduce(
                array_reverse($this->globalMiddleware),
                function ($next, $middlewareClass) {
                    return function (Request $req) use ($next, $middlewareClass) {
                        $middleware = $this->container->make($middlewareClass);
                        return $middleware->handle($req, $next);
                    };
                },
                $destination
            );

            $response = $pipeline($request);
            $response->header('X-Request-Id', $request->getRequestId());
            return $response;
        } catch (ValidationException $e) {
            $response = Response::error(
                $e->getMessage(),
                $e->getErrorCode(),
                $e->getStatusCode(),
                $e->getErrors(),
                $request->getRequestId()
            );
            $this->applyCorsHeaders($response, $request);
            return $response;
        } catch (AppException $e) {
            $response = Response::error(
                $e->getMessage(),
                $e->getErrorCode(),
                $e->getStatusCode(),
                $e->getErrors(),
                $request->getRequestId()
            );
            $this->applyCorsHeaders($response, $request);
            return $response;
        } catch (Throwable $e) {
            $this->logException($e, $request);

            $debug = (bool) Config::get('app.debug', false);
            $message = $debug ? $e->getMessage() : 'An unexpected internal error occurred.';
            $errors = $debug ? [
                'exception' => get_class($e),
                'file' => $e->getFile(),
                'line' => $e->getLine(),
                'trace' => explode("\n", $e->getTraceAsString()),
            ] : null;

            $response = Response::error(
                $message,
                'INTERNAL_SERVER_ERROR',
                500,
                $errors,
                $request->getRequestId()
            );
            $this->applyCorsHeaders($response, $request);
            return $response;
        }
    }

    private function applyCorsHeaders(Response $response, Request $request): void
    {
        $origin = $request->header('origin');
        $allowedOrigins = (array) Config::get('cors.allowed_origins', []);
        $exposedHeaders = implode(', ', (array) Config::get('cors.exposed_headers', ['X-Request-Id', 'X-CSRF-Token']));

        if ($origin !== null && in_array($origin, $allowedOrigins, true)) {
            $response->header('Access-Control-Allow-Origin', $origin)
                     ->header('Access-Control-Allow-Credentials', 'true')
                     ->header('Vary', 'Origin');
        }

        $response->header('Access-Control-Expose-Headers', $exposedHeaders)
                 ->header('X-Content-Type-Options', 'nosniff')
                 ->header('X-Frame-Options', 'DENY')
                 ->header('X-XSS-Protection', '1; mode=block')
                 ->header('Referrer-Policy', 'strict-origin-when-cross-origin');
    }

    public function run(): void
    {
        $request = Request::capture();
        $response = $this->handle($request);
        $response->send();
    }

    private function logException(Throwable $e, Request $request): void
    {
        $logDir = $this->basePath . '/storage/logs';
        if (!is_dir($logDir)) {
            @mkdir($logDir, 0755, true);
        }

        $logFile = $logDir . '/app.log';
        $timestamp = date('Y-m-d H:i:s');
        $logEntry = sprintf(
            "[%s] ERROR [RequestId: %s] %s: %s in %s:%d\nRequest: %s %s | IP: %s\nStack Trace:\n%s\n\n",
            $timestamp,
            $request->getRequestId(),
            get_class($e),
            $e->getMessage(),
            $e->getFile(),
            $e->getLine(),
            $request->getMethod(),
            $request->getUri(),
            $request->getClientIp(),
            $e->getTraceAsString()
        );

        @file_put_contents($logFile, $logEntry, FILE_APPEND);
    }
}
