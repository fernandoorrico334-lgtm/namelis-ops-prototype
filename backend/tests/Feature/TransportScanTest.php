<?php

namespace Tests\Feature;

use App\Enums\OrderStatus;
use App\Models\Order;
use App\Models\TransportJob;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TransportScanTest extends TestCase
{
    use RefreshDatabase;

    public function test_courier_scan_moves_order_to_transport(): void
    {
        $courier = User::factory()->create();
        $courier->assignRole('courier');
        $order = Order::factory()->create(['status' => OrderStatus::AwaitingPickup]);
        TransportJob::factory()->for($order)->create([
            'barcode_value' => $order->public_number,
            'status' => 'pending',
        ]);

        $response = $this->actingAs($courier)->postJson('/api/courier/scans', [
            'barcode' => $order->public_number,
            'action' => 'picked_up',
        ]);

        $response->assertOk();
        $this->assertDatabaseHas('orders', [
            'id' => $order->id,
            'status' => OrderStatus::InTransport->value,
        ]);
    }
}
