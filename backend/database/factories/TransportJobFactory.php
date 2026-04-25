<?php

namespace Database\Factories;

use App\Models\Order;
use Illuminate\Database\Eloquent\Factories\Factory;

class TransportJobFactory extends Factory
{
    public function definition(): array
    {
        return [
            'order_id' => Order::factory(),
            'type' => 'pickup',
            'status' => 'pending',
            'barcode_value' => fake()->unique()->bothify('NML-2026-#####'),
            'scheduled_at' => now()->addDay(),
        ];
    }
}
