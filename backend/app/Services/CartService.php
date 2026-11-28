<?php

declare(strict_types=1);

namespace Craftora\Services;

use Craftora\Exceptions\AppException;
use Craftora\Exceptions\NotFoundException;
use Craftora\Repositories\CartRepository;
use Craftora\Repositories\ProductRepository;
use Craftora\Validators\CartValidator;

class CartService
{
    private CartRepository $cartRepo;
    private ProductRepository $productRepo;
    private CartValidator $validator;

    public function __construct(
        CartRepository $cartRepo,
        ProductRepository $productRepo,
        CartValidator $validator
    ) {
        $this->cartRepo = $cartRepo;
        $this->productRepo = $productRepo;
        $this->validator = $validator;
    }

    public function getCart(int $userId): array
    {
        $rawItems = $this->cartRepo->getUserCart($userId);

        $items = [];
        $cartSubtotal = 0.0;
        $totalQuantity = 0;
        $warnings = [];

        foreach ($rawItems as $row) {
            $qty = (int) $row['quantity'];
            $stock = (int) $row['stock_quantity'];
            $price = (float) $row['price'];
            $itemSubtotal = $price * $qty;

            $isAvailable = true;
            $availabilityReason = null;

            if ($row['product_deleted_at'] !== null) {
                $isAvailable = false;
                $availabilityReason = 'Product is no longer available.';
                $warnings[] = "Product '{$row['product_name']}' is no longer available.";
            } elseif ($row['product_status'] !== 'ACTIVE' || $row['moderation_status'] !== 'APPROVED') {
                $isAvailable = false;
                $availabilityReason = 'Product is not available for purchase.';
                $warnings[] = "Product '{$row['product_name']}' is currently unavailable.";
            } elseif ($row['category_status'] !== 'ACTIVE') {
                $isAvailable = false;
                $availabilityReason = 'Product category is inactive.';
                $warnings[] = "Category for '{$row['product_name']}' is currently inactive.";
            } elseif ($row['seller_status'] !== 'ACTIVE') {
                $isAvailable = false;
                $availabilityReason = 'Seller is currently inactive.';
                $warnings[] = "The seller of '{$row['product_name']}' is currently unavailable.";
            } elseif ($stock <= 0) {
                $isAvailable = false;
                $availabilityReason = 'Product is out of stock.';
                $warnings[] = "Product '{$row['product_name']}' is out of stock.";
            } elseif ($qty > $stock) {
                $isAvailable = false;
                $availabilityReason = "Requested quantity exceeds available stock ({$stock} remaining).";
                $warnings[] = "Only {$stock} unit(s) of '{$row['product_name']}' available.";
            }

            if ($isAvailable) {
                $cartSubtotal += $itemSubtotal;
                $totalQuantity += $qty;
            }

            $items[] = [
                'cartId' => (int) $row['cart_id'],
                'productId' => (int) $row['product_id'],
                'productName' => $row['product_name'],
                'productSlug' => $row['product_slug'],
                'sku' => $row['sku'],
                'unitPrice' => number_format($price, 2, '.', ''),
                'quantity' => $qty,
                'subtotal' => number_format($itemSubtotal, 2, '.', ''),
                'availableStock' => $stock,
                'isAvailable' => $isAvailable,
                'availabilityReason' => $availabilityReason,
                'primaryImage' => $row['primary_image'],
                'seller' => [
                    'id' => (int) $row['seller_id'],
                    'shopName' => $row['shop_name'],
                    'shopSlug' => $row['shop_slug'],
                ],
                'category' => [
                    'id' => (int) $row['category_id'],
                    'name' => $row['category_name'],
                ],
            ];
        }

        return [
            'items' => $items,
            'totalQuantity' => $totalQuantity,
            'subtotal' => number_format($cartSubtotal, 2, '.', ''),
            'currency' => 'INR',
            'warnings' => array_values(array_unique($warnings)),
        ];
    }

    public function addItem(int $userId, int $productId, int $quantity): array
    {
        $this->validator->validateAddToCart(['productId' => $productId, 'quantity' => $quantity]);

        $product = $this->productRepo->findById($productId);
        if (!$product || $product['deleted_at'] !== null) {
            throw new NotFoundException('Product not found.');
        }

        if ($product['status'] !== 'ACTIVE' || $product['moderation_status'] !== 'APPROVED') {
            throw new AppException('This product is not currently available for purchase.', 'PRODUCT_UNAVAILABLE', 422);
        }

        if ($product['category_status'] !== 'ACTIVE') {
            throw new AppException('The category for this product is inactive.', 'CATEGORY_INACTIVE', 422);
        }

        if ($product['seller_account_status'] !== 'ACTIVE') {
            throw new AppException('The artisan for this product is currently unavailable.', 'SELLER_UNAVAILABLE', 422);
        }

        $stock = (int) $product['stock_quantity'];
        if ($stock <= 0) {
            throw new AppException('This product is out of stock.', 'OUT_OF_STOCK', 422);
        }

        // Check existing cart quantity
        $existing = $this->cartRepo->findItem($userId, $productId);
        $totalQty = $quantity + ($existing ? (int) $existing['quantity'] : 0);

        if ($totalQty > $stock) {
            throw new AppException(
                "Cannot add {$quantity} items. You already have " . ($existing ? (int) $existing['quantity'] : 0) .
                " in cart, and only {$stock} are in stock.",
                'INSUFFICIENT_STOCK',
                422
            );
        }

        $this->cartRepo->addItem($userId, $productId, $quantity);

        return $this->getCart($userId);
    }

    public function updateQuantity(int $userId, int $productId, int $quantity): array
    {
        $this->validator->validateUpdateQuantity(['quantity' => $quantity]);

        if ($quantity <= 0) {
            return $this->removeItem($userId, $productId);
        }

        $product = $this->productRepo->findById($productId);
        if (!$product) {
            throw new NotFoundException('Product not found.');
        }

        $stock = (int) $product['stock_quantity'];
        if ($quantity > $stock) {
            throw new AppException("Cannot update quantity to {$quantity}. Only {$stock} units available in stock.", 'INSUFFICIENT_STOCK', 422);
        }

        $this->cartRepo->updateQuantity($userId, $productId, $quantity);

        return $this->getCart($userId);
    }

    public function removeItem(int $userId, int $productId): array
    {
        $this->cartRepo->removeItem($userId, $productId);
        return $this->getCart($userId);
    }

    public function clearCart(int $userId): array
    {
        $this->cartRepo->clearUserCart($userId);
        return $this->getCart($userId);
    }
}
