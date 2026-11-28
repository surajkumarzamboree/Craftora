<?php

declare(strict_types=1);

namespace Craftora\Tests\Feature;

use Craftora\Tests\TestCase;

class HealthAndReadyTest extends TestCase
{
    public function testHealthEndpointReturns200AndJson(): void
    {
        $response = $this->request('GET', '/api/v1/health');
        $this->assertEquals(200, $response->getStatusCode());

        $data = json_decode($response->getContent(), true);
        $this->assertTrue($data['success']);
        $this->assertEquals('healthy', $data['data']['status']);
    }

    public function testMediaEndpointRejectsPathTraversal(): void
    {
        $response = $this->request('GET', '/api/v1/media/../../etc/passwd');
        $this->assertEquals(404, $response->getStatusCode());
    }
}
