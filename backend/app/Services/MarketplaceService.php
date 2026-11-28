<?php

declare(strict_types=1);

namespace Craftora\Services;

use Craftora\Exceptions\NotFoundException;
use Craftora\Repositories\CategoryRepository;
use Craftora\Repositories\ProductRepository;
use Craftora\Repositories\SellerProfileRepository;

class MarketplaceService
{
    private ProductRepository $productRepo;
    private CategoryRepository $categoryRepo;
    private SellerProfileRepository $sellerRepo;

    public function __construct(
        ProductRepository $productRepo,
        CategoryRepository $categoryRepo,
        SellerProfileRepository $sellerRepo
    ) {
        $this->productRepo = $productRepo;
        $this->categoryRepo = $categoryRepo;
        $this->sellerRepo = $sellerRepo;
    }

    public function getProducts(array $filters = [], int $page = 1, int $limit = 20): array
    {
        $limit = min(max(1, $limit), 100);
        return $this->productRepo->listPublic($filters, $page, $limit);
    }

    public function getFeaturedProducts(int $limit = 8): array
    {
        return $this->productRepo->listPublic(['featured' => true], 1, $limit)['data'];
    }

    public function getProductBySlug(string $slug): array
    {
        $product = $this->productRepo->findBySlug($slug, true);
        if (!$product) {
            throw new NotFoundException("Product '{$slug}' not found.");
        }
        return $product;
    }

    public function getProductById(int $id): array
    {
        $product = $this->productRepo->findById($id, true);
        if (!$product) {
            throw new NotFoundException("Product with ID {$id} not found.");
        }
        return $product;
    }

    public function getRelatedProducts(string $slug, int $limit = 4): array
    {
        $product = $this->getProductBySlug($slug);
        $categoryId = (int) $product['category_id'];

        $results = $this->productRepo->listPublic(['category' => (string) $categoryId], 1, $limit + 1);
        $filtered = array_values(array_filter($results['data'], function ($item) use ($product) {
            return (int) $item['id'] !== (int) $product['id'];
        }));

        return array_slice($filtered, 0, $limit);
    }

    public function getShopBySlug(string $slug): array
    {
        $shop = $this->sellerRepo->findByShopSlug($slug);
        if (!$shop || $shop['verification_status'] !== 'APPROVED') {
            throw new NotFoundException("Artisan shop '{$slug}' not found.");
        }
        return $shop;
    }

    public function getShopProducts(string $shopSlug, array $filters = [], int $page = 1, int $limit = 20): array
    {
        $this->getShopBySlug($shopSlug);
        $filters['seller'] = $shopSlug;
        return $this->getProducts($filters, $page, $limit);
    }
}
