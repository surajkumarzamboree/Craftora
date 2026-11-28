<?php

declare(strict_types=1);

namespace Craftora\Controllers\Admin;

use Craftora\Core\Request;
use Craftora\Core\Response;
use Craftora\Repositories\AuditLogRepository;

class AdminAuditLogController
{
    private AuditLogRepository $repo;

    public function __construct(AuditLogRepository $repo)
    {
        $this->repo = $repo;
    }

    public function index(Request $request): Response
    {
        $page = max(1, (int) $request->query('page', 1));
        $limit = min(max(1, (int) $request->query('limit', 50)), 100);

        $result = $this->repo->list($request->query(), $page, $limit);
        return Response::success($result['data'], 'Audit log entries retrieved', 200, $result['meta']);
    }
}
