<?php

declare(strict_types=1);

namespace Craftora\Database\Seeders;

use Craftora\Core\Database;
use PDO;

class DatabaseSeeder
{
    private PDO $db;

    public function __construct(?PDO $db = null)
    {
        $this->db = $db ?? Database::getConnection();
    }

    public function run(): void
    {
        echo "Seeding Craftora development dataset..." . PHP_EOL;

        // 1. Seed Administrator
        $adminId = $this->seedAdmin();

        // 2. Seed Sellers
        $sellers = $this->seedSellers($adminId);

        // 3. Seed Customers
        $customers = $this->seedCustomers();

        // 4. Seed Categories
        $categories = $this->seedCategories();

        // 5. Seed Products & Images
        $products = $this->seedProducts($sellers, $categories);

        // 6. Seed Customer Addresses
        $addresses = $this->seedAddresses($customers);

        // 7. Seed Orders & Payments
        $this->seedOrdersAndPayments($customers, $products, $addresses, $adminId);

        // 8. Seed Audit Logs
        $this->seedAuditLogs($adminId, $sellers, $customers);

        echo "Database seeding completed successfully!" . PHP_EOL;
    }

    private function seedAdmin(): int
    {
        $email = 'admin@craftora.com';
        $stmt = $this->db->prepare("SELECT id FROM `users` WHERE email = :email");
        $stmt->execute(['email' => $email]);
        $existing = $stmt->fetchColumn();

        if ($existing) {
            return (int) $existing;
        }

        $hash = password_hash('Admin@Craftora2026!', PASSWORD_DEFAULT);
        $insert = $this->db->prepare("
            INSERT INTO `users` (`name`, `email`, `password_hash`, `phone`, `role`, `status`, `created_at`, `updated_at`)
            VALUES ('Craftora Administrator', :email, :hash, '+919876500001', 'ADMIN', 'ACTIVE', NOW(), NOW())
        ");
        $insert->execute(['email' => $email, 'hash' => $hash]);

        return (int) $this->db->lastInsertId();
    }

    private function seedSellers(int $adminId): array
    {
        $sellersData = [
            [
                'name' => 'Priya Sharma',
                'email' => 'priya.sharma@craftora.com',
                'phone' => '+919876510001',
                'shop_name' => 'Mitti & Fire Ceramics',
                'shop_slug' => 'mitti-and-fire',
                'description' => 'Wheel-thrown terracotta, stoneware mugs, and sculptural vases handcrafted in Jaipur with mineral glazes.',
                'city' => 'Jaipur',
                'state' => 'Rajasthan',
                'postal_code' => '302001',
                'status' => 'APPROVED',
            ],
            [
                'name' => 'Ananya Rao',
                'email' => 'ananya.rao@craftora.com',
                'phone' => '+919876510002',
                'shop_name' => 'Vana Botanical Scents',
                'shop_slug' => 'vana-botanicals',
                'description' => 'Pure hand-poured soy wax candles, pure botanical essential oil diffusers, and floral room mists.',
                'city' => 'Bengaluru',
                'state' => 'Karnataka',
                'postal_code' => '560001',
                'status' => 'APPROVED',
            ],
            [
                'name' => 'Rajesh Verma',
                'email' => 'rajesh.verma@craftora.com',
                'phone' => '+919876510003',
                'shop_name' => 'Hastshilp Woodworks',
                'shop_slug' => 'hastshilp-woodworks',
                'description' => 'Artisanal carved mango wood platters, teak spice boxes, and live-edge accent pieces from Saharanpur.',
                'city' => 'Saharanpur',
                'state' => 'Uttar Pradesh',
                'postal_code' => '247001',
                'status' => 'APPROVED',
            ],
            [
                'name' => 'Meera Joshi',
                'email' => 'meera.joshi@craftora.com',
                'phone' => '+919876510004',
                'shop_name' => 'Dhaga Handwoven Textiles',
                'shop_slug' => 'dhaga-textiles',
                'description' => 'Organic handspun khadi throws, block-printed table linen, and hand-embroidered cushion covers.',
                'city' => 'Ahmedabad',
                'state' => 'Gujarat',
                'postal_code' => '380001',
                'status' => 'PENDING', // 1 pending seller
            ],
        ];

        $sellerIds = [];
        $pwd = password_hash('Seller@Craftora2026!', PASSWORD_DEFAULT);

        foreach ($sellersData as $s) {
            $check = $this->db->prepare("SELECT id FROM `users` WHERE email = :email");
            $check->execute(['email' => $s['email']]);
            $uId = $check->fetchColumn();

            if (!$uId) {
                $insUser = $this->db->prepare("
                    INSERT INTO `users` (`name`, `email`, `password_hash`, `phone`, `role`, `status`, `created_at`, `updated_at`)
                    VALUES (:name, :email, :hash, :phone, 'SELLER', 'ACTIVE', NOW(), NOW())
                ");
                $insUser->execute([
                    'name' => $s['name'],
                    'email' => $s['email'],
                    'hash' => $pwd,
                    'phone' => $s['phone'],
                ]);
                $uId = (int) $this->db->lastInsertId();

                $approvedAt = $s['status'] === 'APPROVED' ? date('Y-m-d H:i:s') : null;
                $approvedBy = $s['status'] === 'APPROVED' ? $adminId : null;

                $insProfile = $this->db->prepare("
                    INSERT INTO `seller_profiles` (
                        `user_id`, `shop_name`, `shop_slug`, `description`, `business_address`,
                        `city`, `state`, `postal_code`, `verification_status`, `approved_by`,
                        `approved_at`, `created_at`, `updated_at`
                    ) VALUES (
                        :uid, :sname, :sslug, :desc, 'Artisan Studio Road',
                        :city, :state, :pin, :vstatus, :app_by,
                        :app_at, NOW(), NOW()
                    )
                ");
                $insProfile->execute([
                    'uid' => $uId,
                    'sname' => $s['shop_name'],
                    'sslug' => $s['shop_slug'],
                    'desc' => $s['description'],
                    'city' => $s['city'],
                    'state' => $s['state'],
                    'pin' => $s['postal_code'],
                    'vstatus' => $s['status'],
                    'app_by' => $approvedBy,
                    'app_at' => $approvedAt,
                ]);
            }

            $sellerIds[$s['shop_slug']] = (int) $uId;
        }

        return $sellerIds;
    }

    private function seedCustomers(): array
    {
        $customers = [
            ['name' => 'Rohan Gupta', 'email' => 'rohan.gupta@craftora.com', 'phone' => '+919876520001'],
            ['name' => 'Sneha Patel', 'email' => 'sneha.patel@craftora.com', 'phone' => '+919876520002'],
            ['name' => 'Vikram Nair', 'email' => 'vikram.nair@craftora.com', 'phone' => '+919876520003'],
            ['name' => 'Pooja Iyer', 'email' => 'pooja.iyer@craftora.com', 'phone' => '+919876520004'],
            ['name' => 'Arjun Mehta', 'email' => 'arjun.mehta@craftora.com', 'phone' => '+919876520005'],
        ];

        $customerIds = [];
        $pwd = password_hash('Customer@Craftora2026!', PASSWORD_DEFAULT);

        foreach ($customers as $c) {
            $check = $this->db->prepare("SELECT id FROM `users` WHERE email = :email");
            $check->execute(['email' => $c['email']]);
            $uId = $check->fetchColumn();

            if (!$uId) {
                $stmt = $this->db->prepare("
                    INSERT INTO `users` (`name`, `email`, `password_hash`, `phone`, `role`, `status`, `created_at`, `updated_at`)
                    VALUES (:name, :email, :hash, :phone, 'CUSTOMER', 'ACTIVE', NOW(), NOW())
                ");
                $stmt->execute([
                    'name' => $c['name'],
                    'email' => $c['email'],
                    'hash' => $pwd,
                    'phone' => $c['phone'],
                ]);
                $uId = (int) $this->db->lastInsertId();
            }

            $customerIds[] = (int) $uId;
        }

        return $customerIds;
    }

    private function seedCategories(): array
    {
        $cats = [
            ['name' => 'Handmade Jewellery', 'slug' => 'handmade-jewellery', 'desc' => 'Artisanal brass, terracotta, and oxidized silver jewellery.', 'sort' => 1],
            ['name' => 'Pottery and Ceramics', 'slug' => 'pottery-and-ceramics', 'desc' => 'Studio ceramics, hand-pinched mugs, and terracotta vases.', 'sort' => 2],
            ['name' => 'Home Decor', 'slug' => 'home-decor', 'desc' => 'Handcrafted accents, macramé wall hangings, and brass planters.', 'sort' => 3],
            ['name' => 'Candles and Fragrances', 'slug' => 'candles-and-fragrances', 'desc' => 'Pure botanical wax candles, incense, and wellness mists.', 'sort' => 4],
            ['name' => 'Wooden Crafts', 'slug' => 'wooden-crafts', 'desc' => 'Carved mango wood serving trays, bowls, and teak boxes.', 'sort' => 5],
            ['name' => 'Textiles and Embroidery', 'slug' => 'textiles-and-embroidery', 'desc' => 'Handloom throws, block printed runners, and linen cushions.', 'sort' => 6],
            ['name' => 'Paintings and Art', 'slug' => 'paintings-and-art', 'desc' => 'Madhubani paintings, botanical watercolors, and gouache art.', 'sort' => 7],
            ['name' => 'Handmade Gifts', 'slug' => 'handmade-gifts', 'desc' => 'Curated artisan gift boxes and handcrafted keepsakes.', 'sort' => 8],
        ];

        $categoryIds = [];

        foreach ($cats as $cat) {
            $check = $this->db->prepare("SELECT id FROM `categories` WHERE slug = :slug");
            $check->execute(['slug' => $cat['slug']]);
            $cId = $check->fetchColumn();

            if (!$cId) {
                $stmt = $this->db->prepare("
                    INSERT INTO `categories` (`name`, `slug`, `description`, `status`, `sort_order`, `created_at`, `updated_at`)
                    VALUES (:name, :slug, :desc, 'ACTIVE', :sort, NOW(), NOW())
                ");
                $stmt->execute([
                    'name' => $cat['name'],
                    'slug' => $cat['slug'],
                    'desc' => $cat['desc'],
                    'sort' => $cat['sort'],
                ]);
                $cId = (int) $this->db->lastInsertId();
            }

            $categoryIds[$cat['slug']] = (int) $cId;
        }

        return $categoryIds;
    }

    private function seedProducts(array $sellers, array $categories): array
    {
        $mittiId = $sellers['mitti-and-fire'];
        $vanaId = $sellers['vana-botanicals'];
        $woodId = $sellers['hastshilp-woodworks'];

        $productsData = [
            // Pottery & Ceramics (Priya Sharma - Mitti & Fire)
            [
                'seller_id' => $mittiId, 'category' => 'pottery-and-ceramics',
                'name' => 'Handcrafted Terracotta Urn Vase', 'slug' => 'handcrafted-terracotta-urn-vase',
                'sku' => 'CRT-POT-0001', 'price' => 1450.00, 'stock' => 14,
                'short' => 'Earthy ribbed terracotta urn vase shaped on a manual potters wheel.',
                'desc' => 'Formed on a traditional kick-wheel using riverbed alluvial clay, this classical urn vase features gentle exterior horizontal fluting and a matte unglazed finish that breathes natural warmth into modern interiors.',
                'material' => 'Natural Rajasthan Red Terracotta Clay', 'dimensions' => '18 cm x 18 cm x 28 cm',
                'weight' => '1.6 kg', 'care' => 'Wipe clean with a soft dry cloth. Avoid soaking in water.',
                'is_featured' => 1,
            ],
            [
                'seller_id' => $mittiId, 'category' => 'pottery-and-ceramics',
                'name' => 'Hand-Painted Indigo Ceramic Coffee Mug', 'slug' => 'hand-painted-indigo-ceramic-coffee-mug',
                'sku' => 'CRT-POT-0002', 'price' => 620.00, 'stock' => 22,
                'short' => 'Studio stoneware coffee mug with brush-stroke indigo mineral glaze.',
                'desc' => 'High-fired to 1220 degrees Celsius for durability and chip resistance, each mug is individually glazed with natural cobalt oxide strokes. Features a generous thumb-rest handle and smooth drinking rim.',
                'material' => 'High-Fired Stoneware Ceramic', 'dimensions' => '9 cm rim x 11 cm height (340 ml)',
                'weight' => '380 g', 'care' => 'Microwave and dishwasher safe. Non-toxic lead-free glaze.',
                'is_featured' => 1,
            ],
            [
                'seller_id' => $mittiId, 'category' => 'pottery-and-ceramics',
                'name' => 'Sage Green Speckled Ceramic Pasta Bowl', 'slug' => 'sage-green-speckled-ceramic-pasta-bowl',
                'sku' => 'CRT-POT-0003', 'price' => 780.00, 'stock' => 18,
                'short' => 'Wide low-rim ceramic bowl finished in matte sage green glaze.',
                'desc' => 'A versatile shallow bowl crafted for hearty pasta, grain salads, and slow stews. The reactive glaze reveals gentle oatmeal speckles and iron blooms around the lip.',
                'material' => 'Stoneware Clay with Reactive Glaze', 'dimensions' => '22 cm diameter x 5 cm depth',
                'weight' => '620 g', 'care' => 'Dishwasher safe. Avoid extreme thermal shocks.',
                'is_featured' => 0,
            ],
            [
                'seller_id' => $mittiId, 'category' => 'pottery-and-ceramics',
                'name' => 'Minimalist Charcoal Ceramic Planter', 'slug' => 'minimalist-charcoal-ceramic-planter',
                'sku' => 'CRT-POT-0004', 'price' => 1150.00, 'stock' => 4, // Low stock
                'short' => 'Cylindrical tabletop planter with built-in drainage saucer.',
                'desc' => 'Textured charcoal black slip clay with an unglazed raw exterior and a waterproof interior. Ideal for succulents, monsteras, or indoor ferns.',
                'material' => 'Black Stoneware with Mineral Slip', 'dimensions' => '15 cm diameter x 16 cm height',
                'weight' => '1.1 kg', 'care' => 'Drain thoroughly after watering.',
                'is_featured' => 0,
            ],
            [
                'seller_id' => $mittiId, 'category' => 'pottery-and-ceramics',
                'name' => 'Wabi-Sabi Asymmetric Ceramic Pitcher', 'slug' => 'wabi-sabi-asymmetric-ceramic-pitcher',
                'sku' => 'CRT-POT-0005', 'price' => 1890.00, 'stock' => 0, // Out of stock
                'short' => 'Sculptural beverage and flower pitcher inspired by Japanese wabi-sabi aesthetic.',
                'desc' => 'Every fold and dimple is intentionally hand-manipulated before slow wood-firing. Functions beautifully as a water jug or dining centerpiece.',
                'material' => 'Wood-Fired Wild Clay', 'dimensions' => '12 cm base x 24 cm height (950 ml)',
                'weight' => '850 g', 'care' => 'Hand wash gently with mild detergent.',
                'is_featured' => 0,
            ],

            // Candles and Fragrances (Ananya Rao - Vana Botanicals)
            [
                'seller_id' => $vanaId, 'category' => 'candles-and-fragrances',
                'name' => 'Botanical Soy Wax Candle — Cedar & Bergamot', 'slug' => 'botanical-soy-wax-candle-cedar-bergamot',
                'sku' => 'CRT-CAN-0001', 'price' => 890.00, 'stock' => 25,
                'short' => 'Clean-burning soy wax candle in an amber glass jar with wood wick.',
                'desc' => 'Infused with cold-pressed Calabrian bergamot and steam-distilled Himalayan cedarwood essential oils. Features a crackling FSC-certified cherry wood wick with a 50-hour burn time.',
                'material' => '100% Golden Soy Wax, Cotton-Core Wood Wick', 'dimensions' => '7.5 cm diameter x 9 cm height (220 g)',
                'weight' => '440 g with jar', 'care' => 'Trim wick to 5mm before every lighting. Burn for 2-3 hours on first use.',
                'is_featured' => 1,
            ],
            [
                'seller_id' => $vanaId, 'category' => 'candles-and-fragrances',
                'name' => 'Wild Neroli & Jasmine Reed Diffuser', 'slug' => 'wild-neroli-jasmine-reed-diffuser',
                'sku' => 'CRT-CAN-0002', 'price' => 1250.00, 'stock' => 16,
                'short' => 'Alcohol-free reed diffuser with pure Madurai jasmine and orange blossom.',
                'desc' => 'Subtle flame-free home fragrance crafted on a bio-based carrier oil base. Includes eight unbleached natural rattan reeds that gently disperse floral scents for up to 90 days.',
                'material' => 'Plant-Derived Solvent, Pure Essential Oils, Rattan Reeds', 'dimensions' => '150 ml amber bottle',
                'weight' => '320 g', 'care' => 'Flip rattan reeds once weekly for fragrance refresh.',
                'is_featured' => 0,
            ],
            [
                'seller_id' => $vanaId, 'category' => 'candles-and-fragrances',
                'name' => 'Handmade Beeswax Pillar Candle Duo', 'slug' => 'handmade-beeswax-pillar-candle-duo',
                'sku' => 'CRT-CAN-0003', 'price' => 980.00, 'stock' => 3, // Low stock
                'short' => 'Pair of 100% pure filtered raw honeycomb beeswax pillar candles.',
                'desc' => 'Rolled and pressed by hand from Nilgiri forest beeswax. Emits a warm natural honey aroma while naturally purifying indoor air with negative ions.',
                'material' => 'Pure Forest Beeswax, Unbleached Cotton Wick', 'dimensions' => 'Two candles: 6 cm x 12 cm each',
                'weight' => '520 g total', 'care' => 'Keep out of direct drafts.',
                'is_featured' => 1,
            ],
            [
                'seller_id' => $vanaId, 'category' => 'candles-and-fragrances',
                'name' => 'Smoked Oudh & Vetiver Brass Pot Candle', 'slug' => 'smoked-oudh-vetiver-brass-pot-candle',
                'sku' => 'CRT-CAN-0004', 'price' => 1650.00, 'stock' => 8,
                'short' => 'Deep earthy resin candle poured in a reusable handcrafted brass container.',
                'desc' => 'Rich Assam agarwood paired with grounding Kannauj khus roots in natural coconut-soy wax. Once finished, the polished brass vessel serves as an heirloom vanity box.',
                'material' => 'Coconut Wax Blend in Pure Brass Vessel', 'dimensions' => '10 cm diameter x 6.5 cm height',
                'weight' => '650 g', 'care' => 'Brass will naturally patina over time; clean with lemon and salt.',
                'is_featured' => 0,
            ],

            // Wooden Crafts (Rajesh Verma - Hastshilp Woodworks)
            [
                'seller_id' => $woodId, 'category' => 'wooden-crafts',
                'name' => 'Carved Mango Wood Serving Platter', 'slug' => 'carved-mango-wood-serving-platter',
                'sku' => 'CRT-WOD-0001', 'price' => 1750.00, 'stock' => 12,
                'short' => 'Hand-chiseled oblong food platter made from seasoned reclaimed mango wood.',
                'desc' => 'Individually gouged with traditional hand adzes to leave a soft tactile textured rim. Sealed with pure organic cold-pressed walnut oil and beeswax for food-safe entertaining.',
                'material' => 'Seasoned Mango Wood, Food-Grade Walnut Oil Finish', 'dimensions' => '42 cm length x 20 cm width x 3 cm thickness',
                'weight' => '1.2 kg', 'care' => 'Hand wash with warm water only. Re-oil periodically.',
                'is_featured' => 1,
            ],
            [
                'seller_id' => $woodId, 'category' => 'wooden-crafts',
                'name' => 'Artisanal Teak Wood Spice Box with Glass Lid', 'slug' => 'artisanal-teak-wood-spice-box-glass-lid',
                'sku' => 'CRT-WOD-0002', 'price' => 2100.00, 'stock' => 9,
                'short' => 'Nine-compartment brass-hinged traditional masala dabba in solid CP teak.',
                'desc' => 'Featuring dovetailed corner joints and nine removable seasoning cups. The clear glass viewing lid protects fragrant spices while keeping their vibrant colors in view.',
                'material' => 'Reclaimed Teak Wood, Brass Hardware, Clear Glass', 'dimensions' => '22 cm x 22 cm x 7 cm',
                'weight' => '1.4 kg', 'care' => 'Do not immerse in water. Wipe with a damp cloth.',
                'is_featured' => 1,
            ],
            [
                'seller_id' => $woodId, 'category' => 'wooden-crafts',
                'name' => 'Hand-Turned Sheesham Wood Salad Bowls (Set of 2)', 'slug' => 'hand-turned-sheesham-wood-salad-bowls-set-of-2',
                'sku' => 'CRT-WOD-0003', 'price' => 1350.00, 'stock' => 15,
                'short' => 'Pair of lathe-turned Indian rosewood bowls with prominent natural grain.',
                'desc' => 'Turned from solid cross-cut sheesham timber exhibiting deep golden-brown streaks. Polished with non-toxic coconut oil for appetizers, soup, or grain bowls.',
                'material' => 'Solid Indian Rosewood (Sheesham)', 'dimensions' => '16 cm diameter x 6.5 cm depth each',
                'weight' => '700 g total', 'care' => 'Never soak or place in dishwasher.',
                'is_featured' => 0,
            ],
            [
                'seller_id' => $woodId, 'category' => 'wooden-crafts',
                'name' => 'Live-Edge Acacia Wood Coffee Table Board', 'slug' => 'live-edge-acacia-wood-coffee-table-board',
                'sku' => 'CRT-WOD-0004', 'price' => 2850.00, 'stock' => 2, // Low stock
                'short' => 'Rustic centerpiece riser slab with natural raw bark live edges.',
                'desc' => 'Kiln-dried acacia timber showcasing undulating edge contours and natural knot characteristics. Stands on three low turned wooden feet.',
                'material' => 'Single-Slab Acacia Wood', 'dimensions' => '48 cm length x 24 cm width x 6 cm height',
                'weight' => '2.8 kg', 'care' => 'Dust with microfiber cloth.',
                'is_featured' => 0,
            ],

            // Home Decor
            [
                'seller_id' => $mittiId, 'category' => 'home-decor',
                'name' => 'Handmade Macramé Wall Hanging with Brass Accents', 'slug' => 'handmade-macrame-wall-hanging-brass-accents',
                'sku' => 'CRT-DEC-0001', 'price' => 1590.00, 'stock' => 10,
                'short' => 'Bohemian knotted wall tapestry suspended on seasoned driftwood.',
                'desc' => 'Hand-tied from 4mm unbleached natural cotton cords incorporating geometric chevron patterns, fringed tassels, and hand-beaten Indian brass beads.',
                'material' => '100% Twisted Cotton Cord, Natural Driftwood, Brass', 'dimensions' => '35 cm width x 70 cm hanging length',
                'weight' => '650 g', 'care' => 'Gently comb fringe with a wide-tooth comb.',
                'is_featured' => 1,
            ],
            [
                'seller_id' => $woodId, 'category' => 'home-decor',
                'name' => 'Hand-Beaten Brass Planter with Wooden Tripod Stand', 'slug' => 'hand-beaten-brass-planter-wooden-tripod-stand',
                'sku' => 'CRT-DEC-0002', 'price' => 2450.00, 'stock' => 7,
                'short' => 'Solid brass floor vessel elevated on folded sheesham wood legs.',
                'desc' => 'Crafted by hereditary metalworkers in Moradabad using traditional sinking hammers. The dimpled surface catches ambient light and pairs with dark green foliage.',
                'material' => 'Pure Brass Pot with Sheesham Wood Tripod', 'dimensions' => '20 cm diameter x 32 cm total height',
                'weight' => '1.8 kg', 'care' => 'Use an internal plastic nursery pot to prevent water damage to wood.',
                'is_featured' => 0,
            ],

            // Jewellery
            [
                'seller_id' => $vanaId, 'category' => 'handmade-jewellery',
                'name' => 'Brass Floral Statement Earrings with Freshwater Pearls', 'slug' => 'brass-floral-statement-earrings-freshwater-pearls',
                'sku' => 'CRT-JWL-0001', 'price' => 1120.00, 'stock' => 20,
                'short' => 'Hand-chiseled textured brass drop earrings with baroque freshwater pearls.',
                'desc' => 'Inspired by ancient temple lotus motifs, these lightweight earrings are hand-cut from sheet brass, hammer-textured, and finished with sterling silver ear posts.',
                'material' => 'Hammered Brass, Natural Freshwater Pearl, 925 Silver Posts', 'dimensions' => '5.5 cm length x 2.8 cm width',
                'weight' => '18 g pair', 'care' => 'Store in an airtight pouch. Keep away from perfumes.',
                'is_featured' => 1,
            ],
            [
                'seller_id' => $mittiId, 'category' => 'handmade-jewellery',
                'name' => 'Terracotta Beaded Tribal Collar Necklace', 'slug' => 'terracotta-beaded-tribal-collar-necklace',
                'sku' => 'CRT-JWL-0002', 'price' => 850.00, 'stock' => 15,
                'short' => 'Hand-rolled clay beads painted with earth pigments on spun cotton cord.',
                'desc' => 'Each terracotta bead is shaped by hand, sun-baked, kiln-fired, and hand-painted with natural ochre, turmeric, and lampblack pigments.',
                'material' => 'Kiln-Fired Clay Beads, Jute Thread, Brass Clasp', 'dimensions' => '42 cm adjustable length',
                'weight' => '95 g', 'care' => 'Avoid direct water contact.',
                'is_featured' => 0,
            ],

            // Textiles & Embroidery
            [
                'seller_id' => $woodId, 'category' => 'textiles-and-embroidery',
                'name' => 'Handwoven Cotton Table Runner — Desert Sand', 'slug' => 'handwoven-cotton-table-runner-desert-sand',
                'sku' => 'CRT-TEX-0001', 'price' => 1290.00, 'stock' => 18,
                'short' => 'Heavyweight cotton runner woven on a traditional pit-loom in Maheshwar.',
                'desc' => 'Woven with dense textured slub yarns in muted desert sand tones with contrast charcoal fringe ends. Sits flat on dining tables and protects wooden surfaces.',
                'material' => '100% Handloom Cotton', 'dimensions' => '180 cm length x 35 cm width',
                'weight' => '480 g', 'care' => 'Machine wash cold on gentle cycle. Warm iron while damp.',
                'is_featured' => 1,
            ],
            [
                'seller_id' => $vanaId, 'category' => 'textiles-and-embroidery',
                'name' => 'Kantha Embroidered Linen Cushion Cover', 'slug' => 'kantha-embroidered-linen-cushion-cover',
                'sku' => 'CRT-TEX-0002', 'price' => 750.00, 'stock' => 24,
                'short' => 'Pure oatmeal flax linen cover embellished with intricate Kantha running stitch.',
                'desc' => 'Hand-stitched by artisan collectives in West Bengal using traditional running stitches in indigo and rust cotton threads. Includes a concealed YKK zipper.',
                'material' => '100% European Flax Linen with Cotton Thread', 'dimensions' => '45 cm x 45 cm (18x18 inches)',
                'weight' => '190 g', 'care' => 'Hand wash or dry clean. Do not bleach.',
                'is_featured' => 0,
            ],

            // Paintings & Art
            [
                'seller_id' => $mittiId, 'category' => 'paintings-and-art',
                'name' => 'Original Madhubani Tree of Life Painting on Handmade Paper', 'slug' => 'original-madhubani-tree-of-life-painting',
                'sku' => 'CRT-ART-0001', 'price' => 2400.00, 'stock' => 6,
                'short' => 'Traditional Mithila folk art rendered with bamboo dip-pens and plant dyes.',
                'desc' => 'Depicts the sacred Kalpavriksha (Tree of Life) surrounded by dancing peacocks and blooming lotus blossoms, drawn line by line with fine nibs on handmade sun-dried paper.',
                'material' => 'Handmade Cotton Rag Paper, Natural Pigment Inks', 'dimensions' => '30 cm x 40 cm (unframed)',
                'weight' => '110 g', 'care' => 'Frame under glass with acid-free mount.',
                'is_featured' => 1,
            ],
            [
                'seller_id' => $vanaId, 'category' => 'paintings-and-art',
                'name' => 'Botanical Monsoon Gouache Mini Artwork', 'slug' => 'botanical-monsoon-gouache-mini-artwork',
                'sku' => 'CRT-ART-0002', 'price' => 1350.00, 'stock' => 9,
                'short' => 'Original hand-painted monsoon palm leaves on 300gsm cold-press paper.',
                'desc' => 'Layered velvety gouache paint capturing the lush deep green palette of Western Ghats flora after the first seasonal rains.',
                'material' => 'Artist Gouache on 300gsm Cold-Pressed Arches Paper', 'dimensions' => '20 cm x 20 cm',
                'weight' => '80 g', 'care' => 'Keep away from moisture and direct UV sunlight.',
                'is_featured' => 0,
            ],

            // Handmade Gifts
            [
                'seller_id' => $woodId, 'category' => 'handmade-gifts',
                'name' => 'Artisan Brass Tea Strainer with Rosewood Handle', 'slug' => 'artisan-brass-tea-strainer-rosewood-handle',
                'sku' => 'CRT-GFT-0001', 'price' => 820.00, 'stock' => 16,
                'short' => 'Pierced solid brass loose-leaf tea strainer with lathe-turned wooden handle.',
                'desc' => 'An elevated morning ritual accessory hand-spun in pure food-grade brass with a micro-perforated basket and a smooth carved sheesham handle.',
                'material' => 'Food-Safe Brass and Seasoned Rosewood', 'dimensions' => '16 cm total length x 7 cm basket diameter',
                'weight' => '140 g', 'care' => 'Rinse immediately after brewing tea. Hand dry.',
                'is_featured' => 1,
            ],
            [
                'seller_id' => $vanaId, 'category' => 'handmade-gifts',
                'name' => 'Artisanal Wellness Gift Hamper — Serenity Set', 'slug' => 'artisanal-wellness-gift-hamper-serenity-set',
                'sku' => 'CRT-GFT-0002', 'price' => 2950.00, 'stock' => 11,
                'short' => 'Curated handmade gift box featuring soy candle, botanical mist, and soap.',
                'desc' => 'Packaged in a reusable pine wood keepsake box lined with lokta paper. Contains a Lavender & Vetiver soy candle, rose hydrosol face mist, and cold-process shea butter soap.',
                'material' => 'Pine Wood Box with Organic Artisan Products', 'dimensions' => '25 cm x 20 cm x 10 cm',
                'weight' => '1.3 kg', 'care' => 'Store in a cool dry place.',
                'is_featured' => 1,
            ],
        ];

        // Ensure placeholder image directory exists
        $uploadDir = dirname(__DIR__, 2) . '/storage/uploads/products';
        if (!is_dir($uploadDir)) {
            @mkdir($uploadDir, 0755, true);
        }

        $createdProducts = [];

        foreach ($productsData as $p) {
            $catId = $categories[$p['category']];
            $check = $this->db->prepare("SELECT id FROM `products` WHERE sku = :sku");
            $check->execute(['sku' => $p['sku']]);
            $pId = $check->fetchColumn();

            if (!$pId) {
                $stmt = $this->db->prepare("
                    INSERT INTO `products` (
                        `seller_id`, `category_id`, `name`, `slug`, `sku`,
                        `short_description`, `description`, `price`, `stock_quantity`,
                        `material`, `dimensions`, `weight`, `care_instructions`,
                        `status`, `moderation_status`, `is_featured`, `created_at`, `updated_at`
                    ) VALUES (
                        :seller_id, :category_id, :name, :slug, :sku,
                        :short, :desc, :price, :stock,
                        :material, :dimensions, :weight, :care,
                        'ACTIVE', 'APPROVED', :featured, NOW(), NOW()
                    )
                ");

                $stmt->execute([
                    'seller_id' => $p['seller_id'],
                    'category_id' => $catId,
                    'name' => $p['name'],
                    'slug' => $p['slug'],
                    'sku' => $p['sku'],
                    'short' => $p['short'],
                    'desc' => $p['desc'],
                    'price' => $p['price'],
                    'stock' => $p['stock'],
                    'material' => $p['material'],
                    'dimensions' => $p['dimensions'],
                    'weight' => $p['weight'],
                    'care' => $p['care'],
                    'featured' => $p['is_featured'],
                ]);

                $pId = (int) $this->db->lastInsertId();

                // Create placeholder sample image record
                $samplePath = 'products/' . $p['slug'] . '.jpg';
                $localFilePath = dirname(__DIR__, 2) . '/storage/uploads/' . $samplePath;

                // Create a clean sample placeholder image file if not present
                if (!file_exists($localFilePath) && extension_loaded('gd')) {
                    $img = imagecreatetruecolor(600, 600);
                    $bg = imagecolorallocate($img, 245, 240, 235); // Warm ivory
                    $textCol = imagecolorallocate($img, 52, 75, 60); // Craftora primary dark green
                    imagefill($img, 0, 0, $bg);
                    imagestring($img, 5, 50, 280, substr($p['name'], 0, 30), $textCol);
                    imagejpeg($img, $localFilePath, 85);
                    imagedestroy($img);
                }

                $imgStmt = $this->db->prepare("
                    INSERT INTO `product_images` (`product_id`, `storage_path`, `alt_text`, `sort_order`, `is_primary`, `created_at`)
                    VALUES (:pid, :path, :alt, 0, 1, NOW())
                ");
                $imgStmt->execute([
                    'pid' => $pId,
                    'path' => $samplePath,
                    'alt' => $p['name'],
                ]);
            }

            $createdProducts[$p['sku']] = (int) $pId;
        }

        return $createdProducts;
    }

    private function seedAddresses(array $customerIds): array
    {
        $addresses = [
            [
                'user_id' => $customerIds[0],
                'full_name' => 'Rohan Gupta',
                'phone' => '+919876520001',
                'address_line_1' => 'Flat 402, Shanti Vihar Apartments',
                'address_line_2' => '14th Cross, Indiranagar',
                'landmark' => 'Near Metro Station',
                'city' => 'Bengaluru',
                'state' => 'Karnataka',
                'postal_code' => '560038',
                'is_default' => 1,
            ],
            [
                'user_id' => $customerIds[0],
                'full_name' => 'Rohan Gupta (Office)',
                'phone' => '+919876520001',
                'address_line_1' => 'Craftora Tech Park, Tower B, Level 3',
                'address_line_2' => 'Outer Ring Road, Bellandur',
                'landmark' => 'Opposite Central Mall',
                'city' => 'Bengaluru',
                'state' => 'Karnataka',
                'postal_code' => '560103',
                'is_default' => 0,
            ],
            [
                'user_id' => $customerIds[1],
                'full_name' => 'Sneha Patel',
                'phone' => '+919876520002',
                'address_line_1' => 'B-12, Greenwoods Society',
                'address_line_2' => 'Vastrapur Lake Road',
                'landmark' => 'Near Alpha One Mall',
                'city' => 'Ahmedabad',
                'state' => 'Gujarat',
                'postal_code' => '380015',
                'is_default' => 1,
            ],
            [
                'user_id' => $customerIds[2],
                'full_name' => 'Vikram Nair',
                'phone' => '+919876520003',
                'address_line_1' => 'House 7, Palm Grove Enclave',
                'address_line_2' => 'Marine Drive',
                'landmark' => 'Opposite Promenade',
                'city' => 'Kochi',
                'state' => 'Kerala',
                'postal_code' => '682031',
                'is_default' => 1,
            ],
        ];

        $addrIds = [];
        foreach ($addresses as $addr) {
            $check = $this->db->prepare("SELECT id FROM `addresses` WHERE user_id = :uid AND address_line_1 = :line1");
            $check->execute(['uid' => $addr['user_id'], 'line1' => $addr['address_line_1']]);
            $aId = $check->fetchColumn();

            if (!$aId) {
                $stmt = $this->db->prepare("
                    INSERT INTO `addresses` (
                        `user_id`, `full_name`, `phone`, `address_line_1`, `address_line_2`,
                        `landmark`, `city`, `state`, `postal_code`, `country`, `is_default`,
                        `created_at`, `updated_at`
                    ) VALUES (
                        :uid, :name, :phone, :l1, :l2,
                        :lm, :city, :state, :pin, 'India', :def,
                        NOW(), NOW()
                    )
                ");
                $stmt->execute([
                    'uid' => $addr['user_id'],
                    'name' => $addr['full_name'],
                    'phone' => $addr['phone'],
                    'l1' => $addr['address_line_1'],
                    'l2' => $addr['address_line_2'],
                    'lm' => $addr['landmark'],
                    'city' => $addr['city'],
                    'state' => $addr['state'],
                    'pin' => $addr['postal_code'],
                    'def' => $addr['is_default'],
                ]);
                $aId = (int) $this->db->lastInsertId();
            }

            $addrIds[] = (int) $aId;
        }

        return $addrIds;
    }

    private function seedOrdersAndPayments(array $customers, array $products, array $addresses, int $adminId): void
    {
        // Check if orders already seeded
        $count = (int) $this->db->query("SELECT COUNT(*) FROM `orders`")->fetchColumn();
        if ($count > 0) {
            return;
        }

        $cust1 = $customers[0];
        $cust2 = $customers[1];
        $cust3 = $customers[2];

        // Order 1: Multi-seller order (Pottery from Mitti & Fire + Candle from Vana Botanicals), Delivered, Demo Paid
        $this->createSeedOrder(
            $cust1,
            'CRT-2026-000101',
            'DELIVERED',
            'DEMO_ONLINE',
            'PAID',
            [
                ['sku' => 'CRT-POT-0001', 'qty' => 1, 'fulfillment' => 'DELIVERED'],
                ['sku' => 'CRT-CAN-0001', 'qty' => 2, 'fulfillment' => 'DELIVERED'],
            ],
            $adminId
        );

        // Order 2: Single seller (Wooden Crafts), Shipped, COD (Pending collection)
        $this->createSeedOrder(
            $cust2,
            'CRT-2026-000102',
            'SHIPPED',
            'CASH_ON_DELIVERY',
            'PENDING',
            [
                ['sku' => 'CRT-WOD-0001', 'qty' => 1, 'fulfillment' => 'SHIPPED'],
            ],
            $adminId
        );

        // Order 3: Processing order, Demo Online Paid
        $this->createSeedOrder(
            $cust3,
            'CRT-2026-000103',
            'PROCESSING',
            'DEMO_ONLINE',
            'PAID',
            [
                ['sku' => 'CRT-POT-0002', 'qty' => 2, 'fulfillment' => 'PROCESSING'],
                ['sku' => 'CRT-WOD-0002', 'qty' => 1, 'fulfillment' => 'PROCESSING'],
            ],
            $adminId
        );

        // Order 4: New Pending order, COD Pending
        $this->createSeedOrder(
            $cust1,
            'CRT-2026-000104',
            'PENDING',
            'CASH_ON_DELIVERY',
            'PENDING',
            [
                ['sku' => 'CRT-JWL-0001', 'qty' => 1, 'fulfillment' => 'PENDING'],
            ],
            $adminId
        );

        // Order 5: Cancelled Order with simulated refund
        $this->createSeedOrder(
            $cust2,
            'CRT-2026-000105',
            'CANCELLED',
            'DEMO_ONLINE',
            'REFUNDED',
            [
                ['sku' => 'CRT-DEC-0001', 'qty' => 1, 'fulfillment' => 'CANCELLED'],
            ],
            $adminId,
            true // with refund adjustment
        );
    }

    private function createSeedOrder(
        int $customerId,
        string $orderNumber,
        string $orderStatus,
        string $paymentMethod,
        string $paymentStatus,
        array $items,
        int $adminId,
        bool $createRefund = false
    ): void {
        $subtotal = 0.0;
        $orderItemsData = [];

        foreach ($items as $item) {
            $stmt = $this->db->prepare("SELECT * FROM `products` WHERE `sku` = :sku");
            $stmt->execute(['sku' => $item['sku']]);
            $prod = $stmt->fetch(PDO::FETCH_ASSOC);

            if ($prod) {
                $qty = $item['qty'];
                $price = (float) $prod['price'];
                $itemSubtotal = $price * $qty;
                $subtotal += $itemSubtotal;

                $orderItemsData[] = [
                    'product_id' => $prod['id'],
                    'seller_id' => $prod['seller_id'],
                    'name' => $prod['name'],
                    'sku' => $prod['sku'],
                    'quantity' => $qty,
                    'price' => $price,
                    'subtotal' => $itemSubtotal,
                    'fulfillment' => $item['fulfillment'],
                ];
            }
        }

        $addressSnapshot = [
            'fullName' => 'Seeded Customer',
            'phone' => '+919876543210',
            'addressLine1' => 'Artisan Street 12',
            'city' => 'Bengaluru',
            'state' => 'Karnataka',
            'postalCode' => '560001',
            'country' => 'India',
        ];

        // Insert Order
        $stmtOrder = $this->db->prepare("
            INSERT INTO `orders` (
                `order_number`, `user_id`, `subtotal`, `shipping_amount`, `total_amount`,
                `currency`, `payment_method`, `payment_status`, `order_status`,
                `delivery_address_snapshot`, `created_at`, `updated_at`
            ) VALUES (
                :num, :uid, :sub, 0.00, :total,
                'INR', :pmethod, :pstatus, :ostatus,
                :addr, NOW(), NOW()
            )
        ");
        $stmtOrder->execute([
            'num' => $orderNumber,
            'uid' => $customerId,
            'sub' => $subtotal,
            'total' => $subtotal,
            'pmethod' => $paymentMethod,
            'pstatus' => $paymentStatus,
            'ostatus' => $orderStatus,
            'addr' => json_encode($addressSnapshot),
        ]);
        $orderId = (int) $this->db->lastInsertId();

        // Insert Items
        $firstDetailId = null;
        foreach ($orderItemsData as $od) {
            $stmtDetail = $this->db->prepare("
                INSERT INTO `order_details` (
                    `order_id`, `product_id`, `seller_id`, `product_name_snapshot`,
                    `sku_snapshot`, `quantity`, `unit_price`, `subtotal`,
                    `fulfillment_status`, `created_at`, `updated_at`
                ) VALUES (
                    :oid, :pid, :sid, :pname,
                    :sku, :qty, :price, :sub,
                    :fstatus, NOW(), NOW()
                )
            ");
            $stmtDetail->execute([
                'oid' => $orderId,
                'pid' => $od['product_id'],
                'sid' => $od['seller_id'],
                'pname' => $od['name'],
                'sku' => $od['sku'],
                'qty' => $od['quantity'],
                'price' => $od['price'],
                'sub' => $od['subtotal'],
                'fstatus' => $od['fulfillment'],
            ]);
            $detailId = (int) $this->db->lastInsertId();
            if ($firstDetailId === null) {
                $firstDetailId = $detailId;
            }
        }

        // Insert Payment
        $txn = 'TXN-' . strtoupper($paymentMethod === 'DEMO_ONLINE' ? 'DEMO' : 'COD') . '-' . random_int(10000000, 99999999);
        $paidAt = $paymentStatus === 'PAID' || $paymentStatus === 'REFUNDED' ? date('Y-m-d H:i:s') : null;

        $stmtPay = $this->db->prepare("
            INSERT INTO `payments` (
                `order_id`, `payment_method`, `transaction_reference`, `amount`,
                `currency`, `status`, `paid_at`, `created_at`, `updated_at`
            ) VALUES (
                :oid, :method, :txn, :amount,
                'INR', :status, :paid_at, NOW(), NOW()
            )
        ");
        $stmtPay->execute([
            'oid' => $orderId,
            'method' => $paymentMethod,
            'txn' => $txn,
            'amount' => $subtotal,
            'status' => $paymentStatus,
            'paid_at' => $paidAt,
        ]);
        $paymentId = (int) $this->db->lastInsertId();

        // Insert Status History
        $stmtHist = $this->db->prepare("
            INSERT INTO `order_status_history` (`order_id`, `previous_status`, `new_status`, `changed_by`, `remarks`, `created_at`)
            VALUES (:oid, 'NONE', :status, :by, 'Initial order state provisioning', NOW())
        ");
        $stmtHist->execute(['oid' => $orderId, 'status' => $orderStatus, 'by' => $adminId]);

        // If refund simulation requested
        if ($createRefund) {
            $ref = 'REF-' . random_int(100000, 999999);
            $stmtRef = $this->db->prepare("
                INSERT INTO `payment_adjustments` (
                    `payment_id`, `order_detail_id`, `adjustment_type`, `amount`,
                    `reason`, `reference`, `created_by`, `created_at`
                ) VALUES (
                    :pid, :did, 'REFUND', :amt,
                    'Simulated full order cancellation refund', :ref, :by, NOW()
                )
            ");
            $stmtRef->execute([
                'pid' => $paymentId,
                'did' => $firstDetailId,
                'amt' => $subtotal,
                'ref' => $ref,
                'by' => $adminId,
            ]);
        }
    }

    private function seedAuditLogs(int $adminId, array $sellers, array $customers): void
    {
        $logs = [
            ['actor' => $adminId, 'action' => 'SYSTEM_INITIALIZED', 'type' => 'system', 'id' => 1],
            ['actor' => $adminId, 'action' => 'SELLER_APPROVED', 'type' => 'seller_profiles', 'id' => 1],
            ['actor' => $adminId, 'action' => 'SELLER_APPROVED', 'type' => 'seller_profiles', 'id' => 2],
            ['actor' => $adminId, 'action' => 'SELLER_APPROVED', 'type' => 'seller_profiles', 'id' => 3],
        ];

        foreach ($logs as $l) {
            $stmt = $this->db->prepare("
                INSERT INTO `audit_logs` (`actor_id`, `action`, `entity_type`, `entity_id`, `created_at`)
                VALUES (:actor, :action, :type, :id, NOW())
            ");
            $stmt->execute([
                'actor' => $l['actor'],
                'action' => $l['action'],
                'type' => $l['type'],
                'id' => $l['id'],
            ]);
        }
    }
}
