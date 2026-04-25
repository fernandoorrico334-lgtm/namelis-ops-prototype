<?php

namespace Tests\Feature;

use App\Enums\OrderStatus;
use App\Models\Category;
use App\Models\Clinic;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OrderCreationTest extends TestCase
{
    use RefreshDatabase;

    public function test_dentist_can_create_physical_order_and_generate_pickup_job(): void
    {
        $clinic = Clinic::factory()->create(['approved_at' => now()]);
        $user = User::factory()->for($clinic)->create();
        $user->assignRole('dentist');
        $category = Category::factory()->create();

        $response = $this->actingAs($user)->postJson('/api/orders', [
            'patient_reference' => 'PAC-84A2',
            'category_id' => $category->id,
            'teeth' => [21],
            'shade' => 'A2',
            'mounting_type' => 'unitario',
            'finishing_step' => 'direta',
            'print_mode' => 'physical',
            'requested_delivery_date' => now()->addWeek()->toDateString(),
        ]);

        $response->assertCreated();
        $this->assertDatabaseHas('orders', ['status' => OrderStatus::AwaitingPickup->value]);
        $this->assertDatabaseCount('transport_jobs', 1);
    }
}
