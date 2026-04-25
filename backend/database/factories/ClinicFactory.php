<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class ClinicFactory extends Factory
{
    public function definition(): array
    {
        return [
            'name' => fake()->company(),
            'nif' => fake()->numerify('#########'),
            'address' => fake()->address(),
            'responsible_dentist' => fake()->name(),
            'professional_license' => fake()->bothify('OMD-#####'),
            'phone' => fake()->phoneNumber(),
            'email' => fake()->safeEmail(),
            'approved_at' => now(),
            'active' => true,
        ];
    }
}
