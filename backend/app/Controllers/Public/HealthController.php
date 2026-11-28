<?php

declare(strict_types=1);

namespace Craftora\Controllers\Public;

use Craftora\Core\Config;
use Craftora\Core\Database;
use Craftora\Core\Request;
use Craftora\Core\Response;

class HealthController
{
    public function health(Request $request): Response
    {
        return Response::success([
            'status' => 'healthy',
            'timestamp' => date('c'),
            'service' => 'Craftora REST API',
            'version' => '1.0.0',
            'environment' => Config::get('app.env'),
        ], 'Craftora API service is running');
    }

    public function ready(Request $request): Response
    {
        $dbReady = false;
        $dbError = null;

        try {
            $pdo = Database::getConnection();
            $stmt = $pdo->query("SELECT 1");
            $dbReady = $stmt->fetchColumn() === 1;
        } catch (\Throwable $e) {
            $dbError = $e->getMessage();
        }

        $storageWritable = is_writable(Config::get('uploads.base_path', dirname(__DIR__, 4) . '/storage/uploads'));

        $isReady = $dbReady && $storageWritable;

        $data = [
            'database' => $dbReady ? 'connected' : 'unavailable',
            'storage' => $storageWritable ? 'writable' : 'readonly',
            'timestamp' => date('c'),
        ];

        if (!$isReady) {
            return Response::error('Application is not ready to receive traffic', 'SERVICE_UNAVAILABLE', 503, $data);
        }

        return Response::success($data, 'Craftora system is ready');
    }
}
