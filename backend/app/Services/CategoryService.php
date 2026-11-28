<?php

declare(strict_types=1);

namespace Craftora\Services;

use Craftora\Exceptions\ConflictException;
use Craftora\Exceptions\NotFoundException;
use Craftora\Repositories\AuditLogRepository;
use Craftora\Repositories\CategoryRepository;
use Craftora\Validators\CategoryValidator;

class CategoryService
{
    private CategoryRepository $repo;
    private AuditLogRepository $auditRepo;
    private CategoryValidator $validator;

    public function __construct(
        CategoryRepository $repo,
        AuditLogRepository $auditRepo,
        CategoryValidator $validator
    ) {
        $this->repo = $repo;
        $this->auditRepo = $auditRepo;
        $this->validator = $validator;
    }

    public function getActiveCategories(): array
    {
        return $this->repo->listActive();
    }

    public function getCategoryBySlug(string $slug, bool $activeOnly = true): array
    {
        $cat = $this->repo->findBySlug($slug, $activeOnly);
        if (!$cat) {
            throw new NotFoundException("Category '{$slug}' not found.");
        }
        return $cat;
    }

    public function listAdminCategories(array $filters = [], int $page = 1, int $limit = 50): array
    {
        return $this->repo->listAdmin($filters, $page, $limit);
    }

    public function getCategoryById(int $id): array
    {
        $cat = $this->repo->findById($id);
        if (!$cat) {
            throw new NotFoundException("Category with ID {$id} not found.");
        }
        return $cat;
    }

    public function createCategory(array $data, int $adminId): array
    {
        $this->validator->validateCategory($data);

        $name = trim($data['name']);
        $slug = $this->generateSlug($data['slug'] ?? $name);

        if ($this->repo->findBySlug($slug, false)) {
            throw new ConflictException("Category with slug '{$slug}' already exists.");
        }

        $id = $this->repo->create([
            'name' => $name,
            'slug' => $slug,
            'description' => $data['description'] ?? null,
            'image_path' => $data['image_path'] ?? null,
            'status' => $data['status'] ?? 'ACTIVE',
            'sort_order' => (int) ($data['sort_order'] ?? 0),
        ]);

        $this->auditRepo->record($adminId, 'CATEGORY_CREATED', 'categories', $id, ['name' => $name, 'slug' => $slug]);

        return $this->repo->findById($id);
    }

    public function updateCategory(int $id, array $data, int $adminId): array
    {
        $category = $this->getCategoryById($id);

        $updateData = [];
        if (isset($data['name'])) {
            $updateData['name'] = trim($data['name']);
        }
        if (isset($data['slug'])) {
            $slug = $this->generateSlug($data['slug']);
            $existing = $this->repo->findBySlug($slug, false);
            if ($existing && (int) $existing['id'] !== $id) {
                throw new ConflictException("Category slug '{$slug}' is already taken.");
            }
            $updateData['slug'] = $slug;
        }
        if (array_key_exists('description', $data)) {
            $updateData['description'] = $data['description'];
        }
        if (array_key_exists('image_path', $data)) {
            $updateData['image_path'] = $data['image_path'];
        }
        if (isset($data['status'])) {
            $updateData['status'] = in_array($data['status'], ['ACTIVE', 'INACTIVE'], true) ? $data['status'] : 'ACTIVE';
        }
        if (isset($data['sort_order'])) {
            $updateData['sort_order'] = (int) $data['sort_order'];
        }

        $this->repo->update($id, $updateData);
        $this->auditRepo->record($adminId, 'CATEGORY_UPDATED', 'categories', $id, $updateData);

        return $this->repo->findById($id);
    }

    public function deleteCategory(int $id, int $adminId): bool
    {
        $this->getCategoryById($id);
        $this->repo->softDelete($id);
        $this->auditRepo->record($adminId, 'CATEGORY_DELETED', 'categories', $id);
        return true;
    }

    private function generateSlug(string $name): string
    {
        $slug = strtolower(trim(preg_replace('/[^A-Za-z0-9-]+/', '-', $name), '-'));
        return $slug ?: 'category-' . bin2hex(random_bytes(3));
    }
}
