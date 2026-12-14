<?php

namespace Database\Factories;

use App\Enums\UserAccountStatus;
use App\Enums\UserType;
use App\Models\User;
use Faker\Factory as FakerFactory;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    /**
     * The current password being used by the factory.
     */
    protected static ?string $password;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'first_name' => fake()->firstName(),
            'last_name' => fake()->lastName(),
            'second_last_name' => fake()->optional()->lastName(),
            'email' => fake()->unique()->safeEmail(),
            'user_type' => UserType::Staff,
            'email_verified_at' => now(),
            'password' => static::$password ??= Hash::make('password'),
            'status' => UserAccountStatus::Active,
            'must_change_password' => false,
            'remember_token' => Str::random(10),
        ];
    }

    public function student(): static
    {
        return $this->state(fn (array $attributes) => [
            'user_type' => UserType::Academic,
        ]);
    }

    public function teacher(): static
    {
        return $this->state(fn (array $attributes) => [
            'user_type' => UserType::Workforce,
        ]);
    }

    public function staff(): static
    {
        return $this->state(fn (array $attributes) => [
            'user_type' => UserType::Staff,
        ]);
    }

    /**
     * Stable demo student identity for seeders.
     * Email local-part matches first-name slug:
     * `{name}.{scenario}.{career}.{nn}@example.com`
     */
    public function demoStudent(string $scenarioSlug, string $careerCode, int $index): static
    {
        return $this->student()->state(function () use ($scenarioSlug, $careerCode, $index): array {
            $faker = FakerFactory::create('es_ES');
            // Stable seed per scenario/career/index so re-seeds keep the same name + matching email.
            $faker->seed(crc32("{$scenarioSlug}|{$careerCode}|{$index}"));

            $firstName = $faker->firstName();
            $lastName = $faker->lastName();
            $secondLastName = $faker->lastName();
            $nameSlug = Str::slug($firstName) ?: 'student';
            $careerSlug = strtolower($careerCode);
            // Index suffix keeps emails unique when Faker repeats a first name (padding is only for readable sorting).
            $padded = str_pad((string) $index, 2, '0', STR_PAD_LEFT);

            return [
                'first_name' => $firstName,
                'last_name' => $lastName,
                'second_last_name' => $secondLastName,
                'email' => "{$nameSlug}.{$scenarioSlug}.{$careerSlug}.{$padded}@example.com",
                'user_type' => UserType::Academic,
                'password' => static::$password ??= Hash::make('password'),
                'email_verified_at' => now(),
            ];
        });
    }

    /**
     * Fixed demo login account (not Faker), e.g. alumno@example.com.
     */
    public function fixedDemo(string $email, string $firstName, string $lastName, ?string $secondLastName = null): static
    {
        return $this->student()->state([
            'email' => $email,
            'first_name' => $firstName,
            'last_name' => $lastName,
            'second_last_name' => $secondLastName,
            'user_type' => UserType::Academic,
            'password' => static::$password ??= Hash::make('password'),
            'email_verified_at' => now(),
        ]);
    }

    /**
     * Indicate that the model's email address should be unverified.
     */
    public function unverified(): static
    {
        return $this->state(fn (array $attributes) => [
            'email_verified_at' => null,
        ]);
    }

    public function inactive(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => UserAccountStatus::Inactive,
        ]);
    }

    public function pendingActivation(): static
    {
        return $this->state(fn (array $attributes) => [
            'password' => null,
            'status' => UserAccountStatus::PendingActivation,
        ]);
    }
}
