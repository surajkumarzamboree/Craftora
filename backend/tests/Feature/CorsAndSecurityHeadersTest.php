<?php

declare(strict_types=1);

namespace Craftora\Tests\Feature;

use Craftora\Tests\TestCase;

class CorsAndSecurityHeadersTest extends TestCase
{
    public function testPreflightOptionsReturns204WithAllowedOrigin(): void
    {
        $response = $this->request('OPTIONS', '/api/v1/products', [], [
            'origin' => 'http://localhost:4000',
        ]);

        $this->assertEquals(204, $response->getStatusCode());
        $headers = $response->getHeaders();

        $this->assertEquals('http://localhost:4000', $headers['Access-Control-Allow-Origin'] ?? null);
        $this->assertEquals('true', $headers['Access-Control-Allow-Credentials'] ?? null);
        $this->assertNotNull($headers['Access-Control-Allow-Methods'] ?? null);
    }

    public function testSecurityHeadersPresentOnResponses(): void
    {
        $response = $this->request('GET', '/api/v1/health');

        $headers = $response->getHeaders();
        $this->assertEquals('nosniff', $headers['X-Content-Type-Options'] ?? null);
        $this->assertEquals('DENY', $headers['X-Frame-Options'] ?? null);
    }
}
