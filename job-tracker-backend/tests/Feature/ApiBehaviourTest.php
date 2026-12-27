<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use RuntimeException;
use Tests\TestCase;

/** How the service answers browsers, other origins and health checks. */
class ApiBehaviourTest extends TestCase
{
    use RefreshDatabase;

    public function test_opening_a_protected_address_in_a_browser_answers_401_json(): void
    {
        $this->get('/api/jobs', ['Accept' => 'text/html'])
            ->assertUnauthorized()
            ->assertHeader('Content-Type', 'application/json')
            ->assertJsonPath('message', 'Unauthenticated.');
    }

    public function test_validation_errors_are_json_without_an_accept_header(): void
    {
        $this->post('/api/login', [], ['Accept' => '*/*'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['email', 'password']);
    }

    public function test_missing_records_do_not_reveal_class_names(): void
    {
        $this->actingAs(User::factory()->create(), 'sanctum');

        $this->deleteJson('/api/jobs/999')->assertNotFound()->assertExactJson(['message' => 'Not found']);
        $this->getJson('/api/nothing-here')->assertNotFound()->assertExactJson(['message' => 'Not found']);
    }

    public function test_the_debugging_route_is_gone(): void
    {
        $this->actingAs(User::factory()->create(), 'sanctum')->getJson('/api/test')->assertNotFound();
    }

    public function test_only_listed_origins_may_read_the_api_from_a_browser(): void
    {
        config(['cors.allowed_origins' => ['https://board.example.org'], 'cors.allowed_origins_patterns' => []]);

        $this->getJson('/api/jobs', ['Origin' => 'https://board.example.org'])
            ->assertHeader('Access-Control-Allow-Origin', 'https://board.example.org');

        $other = $this->getJson('/api/jobs', ['Origin' => 'https://other.example.org']);
        $this->assertNotSame('https://other.example.org', $other->headers->get('Access-Control-Allow-Origin'));
        $this->assertNotSame('*', $other->headers->get('Access-Control-Allow-Origin'));
    }

    public function test_signing_in_works_when_the_dashboard_shares_the_api_origin(): void
    {
        User::factory()->create(['email' => 'test@example.com', 'password' => 'long-enough']);

        $response = $this->postJson('/api/login', [
            'email' => 'test@example.com', 'password' => 'long-enough',
        ], ['Origin' => config('app.url'), 'Referer' => config('app.url').'/']);

        $response->assertOk();
        $this->assertSame([], $response->headers->getCookies());
    }

    public function test_the_front_page_and_health_check_answer(): void
    {
        $this->get('/')->assertOk()->assertJsonPath('name', config('app.name'));
        $this->get('/up')->assertOk();
    }

    public function test_the_health_check_fails_when_the_database_does(): void
    {
        DB::shouldReceive('select')->andThrow(new RuntimeException('database is down'));

        $this->get('/up')->assertServerError();
    }
}
