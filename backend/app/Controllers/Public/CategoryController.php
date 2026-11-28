<?php

declare(strict_types=1);

namespace Craftora\Controllers\Public;

use Craftora\Core\Request;
use Craftora\Core\Response;
use Craftora\Services\CategoryService;

class CategoryController
{
    private CategoryService $service;

    public function __construct(CategoryService $service)
    {
        $this->service = $service;
    }

    public function index(Request $request): Response
    {
        $categories = $this->service->getActiveCategories();
        return Response::success($categories, 'Active categories retrieved');
    }

    public function show(Request $request, array $params): Response
    {
        $category = $this->service->getCategoryBySlug($params['slug'], true);
        return Response::success($category, 'Category details retrieved');
    }
}
