-- =====================================================================
-- Craftora Database Development Seed Dataset
-- Academic Project: Web-Based Handmade Products Selling Platform
-- BCA BCSP-064
-- =====================================================================

SET FOREIGN_KEY_CHECKS = 0;

-- 1. Administrator Account (Password: Admin@Craftora2026!)
INSERT INTO `users` (`id`, `name`, `email`, `password_hash`, `phone`, `role`, `status`, `created_at`, `updated_at`)
VALUES (1, 'Craftora Administrator', 'admin@craftora.com', '$2y$10$wT0lVl8dFqHhD8u4G3jB9ecT8.Xg3XJ9Z0vV.UeS8xJ7O9W5f8yGq', '+919876500001', 'ADMIN', 'ACTIVE', NOW(), NOW())
ON DUPLICATE KEY UPDATE `status` = 'ACTIVE';

-- 2. Sellers Accounts (Password: Seller@Craftora2026!)
INSERT INTO `users` (`id`, `name`, `email`, `password_hash`, `phone`, `role`, `status`, `created_at`, `updated_at`) VALUES
(2, 'Priya Sharma', 'priya.sharma@craftora.com', '$2y$10$wT0lVl8dFqHhD8u4G3jB9ecT8.Xg3XJ9Z0vV.UeS8xJ7O9W5f8yGq', '+919876510001', 'SELLER', 'ACTIVE', NOW(), NOW()),
(3, 'Ananya Rao', 'ananya.rao@craftora.com', '$2y$10$wT0lVl8dFqHhD8u4G3jB9ecT8.Xg3XJ9Z0vV.UeS8xJ7O9W5f8yGq', '+919876510002', 'SELLER', 'ACTIVE', NOW(), NOW()),
(4, 'Rajesh Verma', 'rajesh.verma@craftora.com', '$2y$10$wT0lVl8dFqHhD8u4G3jB9ecT8.Xg3XJ9Z0vV.UeS8xJ7O9W5f8yGq', '+919876510003', 'SELLER', 'ACTIVE', NOW(), NOW()),
(5, 'Meera Joshi', 'meera.joshi@craftora.com', '$2y$10$wT0lVl8dFqHhD8u4G3jB9ecT8.Xg3XJ9Z0vV.UeS8xJ7O9W5f8yGq', '+919876510004', 'SELLER', 'ACTIVE', NOW(), NOW())
ON DUPLICATE KEY UPDATE `status` = 'ACTIVE';

-- 3. Seller Profiles
INSERT INTO `seller_profiles` (`id`, `user_id`, `shop_name`, `shop_slug`, `description`, `business_address`, `city`, `state`, `postal_code`, `verification_status`, `approved_by`, `approved_at`, `created_at`, `updated_at`) VALUES
(1, 2, 'Mitti & Fire Ceramics', 'mitti-and-fire', 'Wheel-thrown terracotta, stoneware mugs, and sculptural vases handcrafted in Jaipur with mineral glazes.', '14 Artisan Studio Road', 'Jaipur', 'Rajasthan', '302001', 'APPROVED', 1, NOW(), NOW(), NOW()),
(2, 3, 'Vana Botanical Scents', 'vana-botanicals', 'Pure hand-poured soy wax candles, pure botanical essential oil diffusers, and floral room mists.', '8 Gardenia Way', 'Bengaluru', 'Karnataka', '560001', 'APPROVED', 1, NOW(), NOW(), NOW()),
(3, 4, 'Hastshilp Woodworks', 'hastshilp-woodworks', 'Artisanal carved mango wood platters, teak spice boxes, and live-edge accent pieces from Saharanpur.', '42 Timber Craft Lane', 'Saharanpur', 'Uttar Pradesh', '247001', 'APPROVED', 1, NOW(), NOW(), NOW()),
(4, 5, 'Dhaga Handwoven Textiles', 'dhaga-textiles', 'Organic handspun khadi throws, block-printed table linen, and hand-embroidered cushion covers.', '102 Weaver Colony', 'Ahmedabad', 'Gujarat', '380001', 'PENDING', NULL, NULL, NOW(), NOW())
ON DUPLICATE KEY UPDATE `verification_status` = VALUES(`verification_status`);

-- 4. Customer Accounts (Password: Customer@Craftora2026!)
INSERT INTO `users` (`id`, `name`, `email`, `password_hash`, `phone`, `role`, `status`, `created_at`, `updated_at`) VALUES
(6, 'Rohan Gupta', 'rohan.gupta@craftora.com', '$2y$10$wT0lVl8dFqHhD8u4G3jB9ecT8.Xg3XJ9Z0vV.UeS8xJ7O9W5f8yGq', '+919876520001', 'CUSTOMER', 'ACTIVE', NOW(), NOW()),
(7, 'Sneha Patel', 'sneha.patel@craftora.com', '$2y$10$wT0lVl8dFqHhD8u4G3jB9ecT8.Xg3XJ9Z0vV.UeS8xJ7O9W5f8yGq', '+919876520002', 'CUSTOMER', 'ACTIVE', NOW(), NOW()),
(8, 'Vikram Nair', 'vikram.nair@craftora.com', '$2y$10$wT0lVl8dFqHhD8u4G3jB9ecT8.Xg3XJ9Z0vV.UeS8xJ7O9W5f8yGq', '+919876520003', 'CUSTOMER', 'ACTIVE', NOW(), NOW()),
(9, 'Pooja Iyer', 'pooja.iyer@craftora.com', '$2y$10$wT0lVl8dFqHhD8u4G3jB9ecT8.Xg3XJ9Z0vV.UeS8xJ7O9W5f8yGq', '+919876520004', 'CUSTOMER', 'ACTIVE', NOW(), NOW()),
(10, 'Arjun Mehta', 'arjun.mehta@craftora.com', '$2y$10$wT0lVl8dFqHhD8u4G3jB9ecT8.Xg3XJ9Z0vV.UeS8xJ7O9W5f8yGq', '+919876520005', 'CUSTOMER', 'ACTIVE', NOW(), NOW())
ON DUPLICATE KEY UPDATE `status` = 'ACTIVE';

-- 5. Product Categories
INSERT INTO `categories` (`id`, `name`, `slug`, `description`, `status`, `sort_order`, `created_at`, `updated_at`) VALUES
(1, 'Handmade Jewellery', 'handmade-jewellery', 'Artisanal brass, terracotta, and oxidized silver jewellery.', 'ACTIVE', 1, NOW(), NOW()),
(2, 'Pottery and Ceramics', 'pottery-and-ceramics', 'Studio ceramics, hand-pinched mugs, and terracotta vases.', 'ACTIVE', 2, NOW(), NOW()),
(3, 'Home Decor', 'home-decor', 'Handcrafted accents, macramé wall hangings, and brass planters.', 'ACTIVE', 3, NOW(), NOW()),
(4, 'Candles and Fragrances', 'candles-and-fragrances', 'Pure botanical wax candles, incense, and wellness mists.', 'ACTIVE', 4, NOW(), NOW()),
(5, 'Wooden Crafts', 'wooden-crafts', 'Carved mango wood serving trays, bowls, and teak boxes.', 'ACTIVE', 5, NOW(), NOW()),
(6, 'Textiles and Embroidery', 'textiles-and-embroidery', 'Handloom throws, block printed runners, and linen cushions.', 'ACTIVE', 6, NOW(), NOW()),
(7, 'Paintings and Art', 'paintings-and-art', 'Madhubani paintings, botanical watercolors, and gouache art.', 'ACTIVE', 7, NOW(), NOW()),
(8, 'Handmade Gifts', 'handmade-gifts', 'Curated artisan gift boxes and handcrafted keepsakes.', 'ACTIVE', 8, NOW(), NOW())
ON DUPLICATE KEY UPDATE `status` = 'ACTIVE';

SET FOREIGN_KEY_CHECKS = 1;
