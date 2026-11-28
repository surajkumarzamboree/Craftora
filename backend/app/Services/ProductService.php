<?php

declare(strict_types=1);

namespace Craftora\Services;

use Craftora\Core\Config;
use Craftora\Core\Database;
use Craftora\Exceptions\AppException;
use Craftora\Exceptions\AuthorizationException;
use Craftora\Exceptions\ConflictException;
use Craftora\Exceptions\NotFoundException;
use Craftora\Repositories\AuditLogRepository;
use Craftora\Repositories\CategoryRepository;
use Craftora\Repositories\InventoryMovementRepository;
use Craftora\Repositories\ProductImageRepository;
use Craftora\Repositories\ProductRepository;
use Craftora\Validators\ProductValidator;

class ProductService
{
    private ProductRepository $productRepo;
    private ProductImageRepository $imageRepo;
    private CategoryRepository $categoryRepo;
    private InventoryMovementRepository $inventoryRepo;
    private AuditLogRepository $auditRepo;
    private UploadService $uploadService;
    private ProductValidator $validator;

    public function __construct(
        ProductRepository $productRepo,
        ProductImageRepository $imageRepo,
        CategoryRepository $categoryRepo,
        InventoryMovementRepository $inventoryRepo,
        AuditLogRepository $auditRepo,
        UploadService $uploadService,
        ProductValidator $validator
    ) {
        $this->productRepo = $productRepo;
        $this->imageRepo = $imageRepo;
        $this->categoryRepo = $categoryRepo;
        $this->inventoryRepo = $inventoryRepo;
        $this->auditRepo = $auditRepo;
        $this->uploadService = $uploadService;
        $this->validator = $validator;
    }

    public function createDraft(int $sellerId, array $data): array
    {
        $this->validator->validateProductCreation($data);

        $categoryId = (int) $data['categoryId'];
        $category = $this->categoryRepo->findById($categoryId);
        if (!$category || $category['status'] !== 'ACTIVE') {
            throw new NotFoundException('Selected category is invalid or inactive.');
        }

        $slug = $this->generateUniqueSlug($data['name']);
        $sku = $this->generateUniqueSku($category['name']);

        $productId = Database::transaction(function () use ($sellerId, $categoryId, $data, $slug, $sku) {
            $id = $this->productRepo->create([
                'seller_id' => $sellerId,
                'category_id' => $categoryId,
                'name' => trim($data['name']),
                'slug' => $slug,
                'sku' => $sku,
                'short_description' => $data['shortDescription'] ?? null,
                'description' => trim($data['description']),
                'price' => (float) $data['price'],
                'stock_quantity' => (int) $data['stockQuantity'],
                'material' => $data['material'] ?? null,
                'dimensions' => $data['dimensions'] ?? null,
                'weight' => $data['weight'] ?? null,
                'care_instructions' => $data['careInstructions'] ?? null,
                'status' => 'DRAFT',
                'moderation_status' => 'PENDING',
                'is_featured' => 0,
            ]);

            // Record initial stock movement
            if ((int) $data['stockQuantity'] > 0) {
                $this->inventoryRepo->record($id, 0, (int) $data['stockQuantity'], 'INITIAL_STOCK', null, $sellerId);
            }

            return $id;
        });

        $this->auditRepo->record($sellerId, 'PRODUCT_CREATED', 'products', $productId, ['sku' => $sku]);

        return $this->productRepo->findById($productId);
    }

    public function updateProduct(int $productId, int $sellerId, array $data): array
    {
        $this->validator->validateProductUpdate($data);

        $product = $this->productRepo->findById($productId);
        if (!$product) {
            throw new NotFoundException("Product not found.");
        }

        if ((int) $product['seller_id'] !== $sellerId) {
            throw new AuthorizationException("You do not have permission to modify this product.");
        }

        $updateData = [];

        // Check if significant content fields were changed -> triggers renewed moderation
        $significantFieldsChanged = false;

        if (isset($data['name']) && trim($data['name']) !== $product['name']) {
            $updateData['name'] = trim($data['name']);
            $updateData['slug'] = $this->generateUniqueSlug($data['name'], $productId);
            $significantFieldsChanged = true;
        }

        if (isset($data['description']) && trim($data['description']) !== $product['description']) {
            $updateData['description'] = trim($data['description']);
            $significantFieldsChanged = true;
        }

        if (isset($data['price']) && (float) $data['price'] != (float) $product['price']) {
            $updateData['price'] = (float) $data['price'];
            $significantFieldsChanged = true;
        }

        if (isset($data['material']) && $data['material'] !== $product['material']) {
            $updateData['material'] = $data['material'];
            $significantFieldsChanged = true;
        }

        if (isset($data['categoryId']) && (int) $data['categoryId'] !== (int) $product['category_id']) {
            $cat = $this->categoryRepo->findById((int) $data['categoryId']);
            if (!$cat || $cat['status'] !== 'ACTIVE') {
                throw new NotFoundException('Selected category is invalid or inactive.');
            }
            $updateData['category_id'] = (int) $data['categoryId'];
            $significantFieldsChanged = true;
        }

        // Minor fields (do not reset moderation status)
        if (array_key_exists('shortDescription', $data)) {
            $updateData['short_description'] = $data['shortDescription'];
        }
        if (array_key_exists('dimensions', $data)) {
            $updateData['dimensions'] = $data['dimensions'];
        }
        if (array_key_exists('weight', $data)) {
            $updateData['weight'] = $data['weight'];
        }
        if (array_key_exists('careInstructions', $data)) {
            $updateData['care_instructions'] = $data['careInstructions'];
        }

        // Handle stock quantity change
        if (isset($data['stockQuantity']) && (int) $data['stockQuantity'] !== (int) $product['stock_quantity']) {
            $newStock = (int) $data['stockQuantity'];
            $prevStock = (int) $product['stock_quantity'];
            $updateData['stock_quantity'] = $newStock;

            $this->inventoryRepo->record($productId, $prevStock, $newStock, 'SELLER_MANUAL_ADJUSTMENT', null, $sellerId);
        }

        // If significant product details changed on an approved or rejected product, reset moderation to PENDING
        if ($significantFieldsChanged) {
            $updateData['moderation_status'] = 'PENDING';
            $updateData['rejection_reason'] = null;
        }

        if (!empty($updateData)) {
            $this->productRepo->update($productId, $updateData);
            $this->auditRepo->record($sellerId, 'PRODUCT_UPDATED', 'products', $productId, [
                'significant_change' => $significantFieldsChanged,
            ]);
        }

        return $this->productRepo->findById($productId);
    }

    public function updateStock(int $productId, int $sellerId, int $newStock): array
    {
        $this->validator->validateStockUpdate(['stockQuantity' => $newStock]);

        $product = $this->productRepo->findById($productId);
        if (!$product) {
            throw new NotFoundException("Product not found.");
        }

        if ((int) $product['seller_id'] !== $sellerId) {
            throw new AuthorizationException("You do not have permission to modify this product.");
        }

        $prevStock = (int) $product['stock_quantity'];
        if ($prevStock !== $newStock) {
            Database::transaction(function () use ($productId, $prevStock, $newStock, $sellerId) {
                $this->productRepo->updateStock($productId, $newStock);
                $this->inventoryRepo->record($productId, $prevStock, $newStock, 'SELLER_MANUAL_ADJUSTMENT', null, $sellerId);
            });
            $this->auditRepo->record($sellerId, 'PRODUCT_STOCK_UPDATED', 'products', $productId, [
                'previous' => $prevStock,
                'new' => $newStock,
            ]);
        }

        return $this->productRepo->findById($productId);
    }

    public function submitForReview(int $productId, int $sellerId): array
    {
        $product = $this->productRepo->findById($productId);
        if (!$product) {
            throw new NotFoundException("Product not found.");
        }

        if ((int) $product['seller_id'] !== $sellerId) {
            throw new AuthorizationException("You do not have permission to modify this product.");
        }

        // Must have at least one product image before submission
        $imageCount = $this->imageRepo->countByProductId($productId);
        if ($imageCount === 0) {
            throw new AppException('You must upload at least one product image before submitting for review.', 'IMAGE_REQUIRED', 422);
        }

        $this->productRepo->update($productId, [
            'moderation_status' => 'PENDING',
            'rejection_reason' => null,
        ]);

        $this->auditRepo->record($sellerId, 'PRODUCT_SUBMITTED_FOR_REVIEW', 'products', $productId);

        return $this->productRepo->findById($productId);
    }

    public function updateStatus(int $productId, int $sellerId, string $status): array
    {
        $product = $this->productRepo->findById($productId);
        if (!$product) {
            throw new NotFoundException("Product not found.");
        }

        if ((int) $product['seller_id'] !== $sellerId) {
            throw new AuthorizationException("You do not have permission to modify this product.");
        }

        if ($status === 'ACTIVE' && $product['moderation_status'] !== 'APPROVED') {
            throw new AppException('Only approved products may be activated for public sale.', 'NOT_APPROVED', 422);
        }

        $this->productRepo->update($productId, ['status' => $status]);
        $this->auditRepo->record($sellerId, 'PRODUCT_STATUS_CHANGED', 'products', $productId, ['status' => $status]);

        return $this->productRepo->findById($productId);
    }

    public function addImage(int $productId, int $sellerId, array $file, ?string $altText = null): array
    {
        $product = $this->productRepo->findById($productId);
        if (!$product) {
            throw new NotFoundException("Product not found.");
        }

        if ((int) $product['seller_id'] !== $sellerId) {
            throw new AuthorizationException("You do not have permission to add images to this product.");
        }

        $maxImages = (int) Config::get('uploads.max_product_images', 5);
        $currentCount = $this->imageRepo->countByProductId($productId);
        if ($currentCount >= $maxImages) {
            throw new AppException("Maximum limit of {$maxImages} images reached for this product.", 'IMAGE_LIMIT_REACHED', 422);
        }

        $uploaded = $this->uploadService->storeImage($file, 'products');

        $isPrimary = $currentCount === 0 ? 1 : 0;
        $imageId = $this->imageRepo->create([
            'product_id' => $productId,
            'storage_path' => $uploaded['storage_path'],
            'alt_text' => $altText ?? $product['name'],
            'sort_order' => $currentCount,
            'is_primary' => $isPrimary,
        ]);

        $this->imageRepo->ensurePrimaryImage($productId);
        $this->auditRepo->record($sellerId, 'PRODUCT_IMAGE_ADDED', 'product_images', $imageId);

        return $this->imageRepo->findById($imageId);
    }

    public function deleteImage(int $productId, int $sellerId, int $imageId): bool
    {
        $product = $this->productRepo->findById($productId);
        if (!$product || (int) $product['seller_id'] !== $sellerId) {
            throw new AuthorizationException("Access forbidden.");
        }

        $image = $this->imageRepo->findById($imageId);
        if (!$image || (int) $image['product_id'] !== $productId) {
            throw new NotFoundException("Image not found.");
        }

        $this->uploadService->deleteFile($image['storage_path']);
        $this->imageRepo->delete($imageId);
        $this->imageRepo->ensurePrimaryImage($productId);

        $this->auditRepo->record($sellerId, 'PRODUCT_IMAGE_DELETED', 'product_images', $imageId);
        return true;
    }

    public function setPrimaryImage(int $productId, int $sellerId, int $imageId): array
    {
        $product = $this->productRepo->findById($productId);
        if (!$product || (int) $product['seller_id'] !== $sellerId) {
            throw new AuthorizationException("Access forbidden.");
        }

        $image = $this->imageRepo->findById($imageId);
        if (!$image || (int) $image['product_id'] !== $productId) {
            throw new NotFoundException("Image not found.");
        }

        $this->imageRepo->setPrimary($productId, $imageId);
        $this->auditRepo->record($sellerId, 'PRIMARY_IMAGE_SET', 'product_images', $imageId);

        return $this->imageRepo->findByProductId($productId);
    }

    public function adminApprove(int $productId, int $adminId): array
    {
        $product = $this->productRepo->findById($productId);
        if (!$product) {
            throw new NotFoundException("Product not found.");
        }

        $this->productRepo->update($productId, [
            'moderation_status' => 'APPROVED',
            'rejection_reason' => null,
        ]);

        $this->auditRepo->record($adminId, 'PRODUCT_APPROVED', 'products', $productId);
        return $this->productRepo->findById($productId);
    }

    public function adminReject(int $productId, int $adminId, string $reason): array
    {
        if (trim($reason) === '') {
            throw new AppException('A rejection reason must be provided.', 'REASON_REQUIRED', 422);
        }

        $product = $this->productRepo->findById($productId);
        if (!$product) {
            throw new NotFoundException("Product not found.");
        }

        $this->productRepo->update($productId, [
            'moderation_status' => 'REJECTED',
            'rejection_reason' => trim($reason),
            'status' => 'INACTIVE',
        ]);

        $this->auditRepo->record($adminId, 'PRODUCT_REJECTED', 'products', $productId, ['reason' => $reason]);
        return $this->productRepo->findById($productId);
    }

    public function adminToggleFeatured(int $productId, bool $isFeatured, int $adminId): array
    {
        $product = $this->productRepo->findById($productId);
        if (!$product) {
            throw new NotFoundException("Product not found.");
        }

        $this->productRepo->update($productId, ['is_featured' => $isFeatured ? 1 : 0]);
        $this->auditRepo->record($adminId, 'PRODUCT_FEATURED_TOGGLED', 'products', $productId, ['is_featured' => $isFeatured]);

        return $this->productRepo->findById($productId);
    }

    public function adminUpdateStatus(int $productId, string $status, int $adminId): array
    {
        $product = $this->productRepo->findById($productId);
        if (!$product) {
            throw new NotFoundException("Product not found.");
        }

        $this->productRepo->update($productId, ['status' => $status]);
        $this->auditRepo->record($adminId, 'ADMIN_PRODUCT_STATUS_CHANGED', 'products', $productId, ['status' => $status]);

        return $this->productRepo->findById($productId);
    }

    public function deleteProduct(int $productId, int $sellerId): bool
    {
        $product = $this->productRepo->findById($productId);
        if (!$product) {
            throw new NotFoundException("Product not found.");
        }

        if ((int) $product['seller_id'] !== $sellerId) {
            throw new AuthorizationException("You do not have permission to delete this product.");
        }

        $this->productRepo->update($productId, ['deleted_at' => date('Y-m-d H:i:s')]);
        $this->auditRepo->record($sellerId, 'PRODUCT_DELETED', 'products', $productId);

        return true;
    }

    private function generateUniqueSlug(string $name, ?int $excludeProductId = null): string
    {
        $base = strtolower(trim(preg_replace('/[^A-Za-z0-9-]+/', '-', $name), '-'));
        if ($base === '') {
            $base = 'product';
        }

        $slug = $base;
        $counter = 1;

        while (true) {
            $existing = $this->productRepo->findBySlug($slug, false);
            if (!$existing || ($excludeProductId !== null && (int) $existing['id'] === $excludeProductId)) {
                return $slug;
            }
            $slug = $base . '-' . $counter;
            $counter++;
        }
    }

    private function generateUniqueSku(string $categoryName): string
    {
        $prefix = strtoupper(substr(preg_replace('/[^A-Za-z]/', '', $categoryName), 0, 3));
        if (strlen($prefix) < 3) {
            $prefix = 'CRT';
        }

        return sprintf('CRT-%s-%04d', $prefix, random_int(1000, 9999));
    }
}
