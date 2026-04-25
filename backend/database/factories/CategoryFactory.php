<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class CategoryFactory extends Factory
{
    public function definition(): array
    {
        return [
            'name' => fake()->randomElement(['Coroa Total', 'Faceta', 'Esqueletica', 'Contencao']),
            'description' => fake()->sentence(),
            'base_price' => fake()->randomFloat(2, 50, 350),
            'sort_order' => fake()->numberBetween(1, 20),
            'active' => true,
        ];
    }
}
