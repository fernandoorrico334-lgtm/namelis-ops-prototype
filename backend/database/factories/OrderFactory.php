<?php

namespace Database\Factories;

use App\Enums\OrderStatus;
use App\Enums\PrintMode;
use App\Models\Category;
use App\Models\Clinic;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class OrderFactory extends Factory
{
    public function definition(): array
    {
        return [
            'clinic_id' => Clinic::factory(),
            'requested_by' => User::factory(),
            'category_id' => Category::factory(),
            'public_number' => 'NML-'.now()->year.'-'.fake()->unique()->numerify('#####'),
            'patient_reference' => fake()->bothify('PAC-####'),
            'status' => OrderStatus::AwaitingPickup,
            'print_mode' => PrintMode::Physical,
            'shade' => 'A2',
            'mounting_type' => 'unitario',
            'finishing_step' => 'direta',
            'requested_delivery_date' => now()->addWeek(),
            'estimated_price' => 148,
        ];
    }
}
