<?php

declare(strict_types=1);

namespace Craftora\Controllers\Public;

use Craftora\Core\Config;
use Craftora\Core\Request;
use Craftora\Core\Response;
use Craftora\Exceptions\NotFoundException;

class MediaController
{
    public function serve(Request $request, array $params): Response
    {
        $relativePath = $params['path'] ?? '';

        // Prevent directory traversal attacks
        if (str_contains($relativePath, '..') || str_contains($relativePath, '\\')) {
            throw new NotFoundException('Invalid media path.');
        }

        $basePath = (string) Config::get('uploads.base_path', dirname(__DIR__, 4) . '/storage/uploads');
        $fullPath = $basePath . '/' . ltrim($relativePath, '/');

        if (!file_exists($fullPath) || !is_file($fullPath)) {
            throw new NotFoundException('Media asset not found.');
        }

        $finfo = finfo_open(FILEINFO_MIME_TYPE);
        $mime = finfo_file($finfo, $fullPath);
        finfo_close($finfo);

        $content = file_get_contents($fullPath);

        $response = new Response($content, 200);
        $response->header('Content-Type', $mime ?: 'application/octet-stream')
                 ->header('Content-Length', (string) strlen($content))
                 ->header('Cache-Control', 'public, max-age=2592000, immutable')
                 ->header('X-Content-Type-Options', 'nosniff');

        return $response;
    }
}
