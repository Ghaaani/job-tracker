<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    /** @param array<string, mixed> $overrides */
    private function account(array $overrides = []): array
    {
        return array_merge([
            'name' => 'Test', 'email' => 'test@example.com', 'password' => 'long-enough',
        ], $overrides);
    }

    public function test_user_can_register(): void
    {
        $this->postJson('/api/register', $this->account())
            ->assertCreated()
            ->assertJsonMissingPath('password');

        $this->assertDatabaseHas('users', ['email' => 'test@example.com']);
        $this->assertNotSame('long-enough', User::first()->password);
    }

    public function test_register_rejects_a_used_email_in_any_letter_case(): void
    {
        User::factory()->create(['email' => 'Test@Example.com']);

        foreach (['Test@Example.com', 'test@example.com', 'TEST@example.com'] as $email) {
            $this->postJson('/api/register', $this->account(['email' => $email]))
                ->assertUnprocessable()
                ->assertJsonPath('errors.email.0', 'The email has already been taken.');
        }
    }

    public function test_register_rejects_bad_input_with_an_explanation(): void
    {
        $bad = [
            'password' => ['short', str_repeat('x', 73), ['not', 'text']],
            'name' => ['', ['not', 'text'], str_repeat('x', 256)],
            'email' => ['', 'not-an-email', ['a@example.com'], str_repeat('x', 250).'@example.com'],
        ];

        foreach ($bad as $field => $values) {
            foreach ($values as $value) {
                $this->travel(1)->minutes();
                $this->postJson('/api/register', $this->account([$field => $value]))
                    ->assertUnprocessable()
                    ->assertJsonValidationErrors($field);
                $this->travelBack();
                $this->app['cache']->flush();
            }
        }

        $this->assertDatabaseCount('users', 0);
    }

    public function test_user_can_login_and_use_the_token(): void
    {
        $user = User::factory()->create(['email' => 'test@example.com', 'password' => 'long-enough']);

        $token = $this->postJson('/api/login', ['email' => 'TEST@example.com', 'password' => 'long-enough'])
            ->assertOk()
            ->assertJsonStructure(['token', 'token_type', 'user' => ['id', 'name', 'email']])
            ->assertJsonMissingPath('user.password')
            ->json('token');

        $this->getJson('/api/user', ['Authorization' => 'Bearer '.$token])
            ->assertOk()
            ->assertJsonPath('id', $user->id);
    }

    public function test_accounts_from_before_the_longer_password_rule_can_still_login(): void
    {
        User::factory()->create(['email' => 'old@example.com', 'password' => 'six666']);

        $this->postJson('/api/login', ['email' => 'old@example.com', 'password' => 'six666'])->assertOk();
    }

    public function test_login_fails_the_same_way_for_a_wrong_password_and_an_unknown_email(): void
    {
        User::factory()->create(['email' => 'test@example.com', 'password' => 'long-enough']);

        $wrong = $this->postJson('/api/login', ['email' => 'test@example.com', 'password' => 'wrong'])->assertUnauthorized();
        $unknown = $this->postJson('/api/login', ['email' => 'nobody@example.com', 'password' => 'wrong'])->assertUnauthorized();

        $this->assertSame($wrong->json(), $unknown->json());
    }

    public function test_repeated_login_attempts_are_slowed_down(): void
    {
        User::factory()->create(['email' => 'test@example.com', 'password' => 'long-enough']);
        $attempt = fn (string $password) => $this->postJson('/api/login', ['email' => 'test@example.com', 'password' => $password]);

        foreach (range(1, 5) as $ignored) {
            $attempt('wrong')->assertUnauthorized();
        }

        $attempt('long-enough')->assertTooManyRequests()->assertHeader('Retry-After');

        $this->travel(61)->seconds();
        $attempt('long-enough')->assertOk();
    }

    public function test_repeated_registrations_are_slowed_down(): void
    {
        foreach (range(1, 10) as $number) {
            $this->postJson('/api/register', $this->account(['email' => "user{$number}@example.com"]))->assertCreated();
        }

        $this->postJson('/api/register', $this->account(['email' => 'user11@example.com']))->assertTooManyRequests();
    }

    public function test_a_sign_in_ends_after_thirty_days(): void
    {
        User::factory()->create(['email' => 'test@example.com', 'password' => 'long-enough']);
        $token = $this->postJson('/api/login', ['email' => 'test@example.com', 'password' => 'long-enough'])->json('token');
        $this->app['auth']->forgetGuards();

        $this->travel(29)->days();
        $this->getJson('/api/user', ['Authorization' => 'Bearer '.$token])->assertOk();
        $this->app['auth']->forgetGuards();

        $this->travel(2)->days();
        $this->getJson('/api/user', ['Authorization' => 'Bearer '.$token])->assertUnauthorized();
    }

    public function test_logout_revokes_every_token_of_that_account_only(): void
    {
        $user = User::factory()->create();
        $other = User::factory()->create();
        $token = $user->createToken('laptop')->plainTextToken;
        $user->createToken('phone');
        $other->createToken('laptop');

        $this->postJson('/api/logout', [], ['Authorization' => 'Bearer '.$token])->assertOk();
        $this->app['auth']->forgetGuards();

        $this->getJson('/api/jobs', ['Authorization' => 'Bearer '.$token])->assertUnauthorized();
        $this->assertSame(0, $user->tokens()->count());
        $this->assertSame(1, $other->tokens()->count());
    }
}
