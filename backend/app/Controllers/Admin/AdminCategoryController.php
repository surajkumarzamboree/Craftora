<?php

declare(strict_types=1);

namespace Craftora\Controllers\Admin;

use Craftora\Core\Request;
use Craftora\Core\Response;
use Craftora\Exceptions\AppException;
use Craftora\Services\CategoryService;
use Craftora\Services\UploadService;

class AdminCategoryController
{
    private CategoryService $service;
    private UploadService $uploadService;

    public function __construct(CategoryService $service, UploadService $uploadService)
    {
        $this->service = $service;
        $this->uploadService = $uploadService;
    }

    public function index(Request $request): Response
    {
        $page = max(1, (int) $request->query('page', 1));
        $limit = min(max(1, (int) $request->query('limit', 50)), 100);

        $result = $this->service->listAdminCategories($request->query(), $page, $limit);
        return Response::success($result['data'], 'Categories retrieved', 200, $result['meta']);
    }

    public function store(Request $request): Response
    {
        $admin = $request->getAttribute('user');
        $category = $this->service->createCategory($request->getBody(), (int) $admin['id']);
        return Response::success($category, 'Category created successfully', 201);
    }

    public function show(Request $request, array $params): Response
    {
        $category = $this->service->getCategoryById((int) $params['id']);
        return Response::success($category, 'Category details retrieved');
    }

    public function update(Request $request, array $params): Response
    {
        $admin = $request->getAttribute('user');
        $category = $this->service->updateCategory((int) $params['id'], $request->getBody(), (int) $admin['id']);
        return Response::success($category, 'Category updated successfully');
    }

    public function destroy(Request $request, array $params): Response
    {
        $admin = $request->getAttribute('user');
        $this->service->deleteCategory((int) $params['id'], (int) $admin['id']);
        return Response::success([], 'Category deleted successfully');
    }

    public function uploadImage(Request $request, array $params): Response
    {
        $admin = $request->getAttribute('user');
        $file = $request->file('image');
        if (!$file) {
            throw new AppException('No image file uploaded.', 'FILE_REQUIRED', 422);
        }

        $uploaded = $this->uploadService->storeImage($file, 'categories');
        $category = $this->service->updateCategory((int) $params['id'], ['image_path' => $uploaded['storage_path']], (int) $admin['id']);

        return Response::success($category, 'Category banner image uploaded');
    }
}
