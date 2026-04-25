<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class DocumentGenerationTest extends TestCase
{
    use RefreshDatabase;

    public function test_lab_user_can_request_transport_document_generation(): void
    {
        Storage::fake('local');

        $labUser = User::factory()->create();
        $labUser->assignRole('lab');
        $order = Order::factory()->create();

        $response = $this->actingAs($labUser)->postJson("/api/orders/{$order->id}/transport-document");

        $response->assertCreated();
        $response->assertJsonStructure(['path', 'download_url']);
    }
}
