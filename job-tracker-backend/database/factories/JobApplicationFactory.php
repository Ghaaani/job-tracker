<?php

namespace Database\Factories;

use App\Enums\ApplicationStage;
use App\Models\JobApplication;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<JobApplication>
 */
class JobApplicationFactory extends Factory
{
    /** @return array<string, mixed> */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'company_name' => fake()->company(),
            'position' => fake()->jobTitle(),
            'status' => fake()->randomElement(ApplicationStage::cases())->value,
            'date_applied' => fake()->dateTimeBetween('-2 months')->format('Y-m-d'),
            'notes' => null,
            'application_link' => null,
        ];
    }
}
