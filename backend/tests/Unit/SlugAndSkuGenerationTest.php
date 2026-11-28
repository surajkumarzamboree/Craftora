<?php

declare(strict_types=1);

namespace Craftora\Tests\Unit;

use Craftora\Tests\TestCase;

class SlugAndSkuGenerationTest extends TestCase
{
    public function testSlugGenerationFromProductTitle(): void
    {
        $title = 'Hand-Painted Ceramic Mug (Sage Green & Indigo)';
        $slug = strtolower(trim(preg_replace('/[^A-Za-z0-9-]+/', '-', $title), '-'));

        $this->assertEquals('hand-painted-ceramic-mug-sage-green-indigo', $slug);
    }

    public function testSkuGenerationStructure(): void
    {
        $categoryName = 'Pottery & Ceramics';
        $prefix = strtoupper(substr(preg_replace('/[^A-Za-z]/', '', $categoryName), 0, 3));
        $sku = sprintf('CRT-%s-%04d', $prefix, 1234);

        $this->assertEquals('CRT-POT-1234', $sku);
        $this->assertTrue((bool) preg_match('/^CRT-[A-Z]{3}-\d{4}$/', $sku));
    }
}
