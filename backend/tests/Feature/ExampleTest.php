<?php

namespace Tests\Feature;

use Tests\TestCase;

class ExampleTest extends TestCase
{
    public function test_public_health_endpoint_returns_successful_response(): void
    {
        $response = $this->getJson('/api/public/health');

        $response->assertOk()->assertJson([
            'success' => true,
        ]);
    }
}
