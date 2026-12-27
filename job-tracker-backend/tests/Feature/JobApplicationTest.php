<?php

namespace Tests\Feature;

use App\Models\JobApplication;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class JobApplicationTest extends TestCase
{
    use RefreshDatabase;

    /** @param array<string, mixed> $overrides */
    private function payload(array $overrides = []): array
    {
        return array_merge([
            'company_name' => 'Acme',
            'position' => 'Junior Developer',
            'status' => 'Applied',
            'date_applied' => '2026-01-12',
        ], $overrides);
    }

    private function signIn(): User
    {
        $user = User::factory()->create();
        $this->actingAs($user, 'sanctum');

        return $user;
    }

    public function test_jobs_endpoints_require_authentication(): void
    {
        $job = JobApplication::factory()->create();

        $this->getJson('/api/jobs')->assertUnauthorized();
        $this->postJson('/api/jobs', $this->payload())->assertUnauthorized();
        $this->putJson("/api/jobs/{$job->id}", $this->payload())->assertUnauthorized();
        $this->patchJson("/api/jobs/{$job->id}", ['status' => 'Offer'])->assertUnauthorized();
        $this->deleteJson("/api/jobs/{$job->id}")->assertUnauthorized();

        $this->assertDatabaseCount('job_applications', 1);
    }

    public function test_user_can_create_and_list_their_jobs(): void
    {
        $user = $this->signIn();

        $this->postJson('/api/jobs', $this->payload())->assertOk()->assertJsonPath('user_id', $user->id);
        $this->postJson('/api/jobs', $this->payload(['company_name' => 'Second']))->assertOk();

        $this->getJson('/api/jobs')
            ->assertOk()
            ->assertJsonCount(2)
            ->assertJsonPath('0.company_name', 'Second')
            ->assertJsonPath('1.company_name', 'Acme');
    }

    public function test_one_account_cannot_see_change_or_delete_another_accounts_jobs(): void
    {
        $job = JobApplication::factory()->create(['company_name' => 'Private', 'status' => 'Applied']);
        $before = $job->fresh()->getAttributes();
        $this->signIn();

        $this->getJson('/api/jobs')->assertOk()->assertExactJson([]);
        $this->putJson("/api/jobs/{$job->id}", $this->payload())->assertNotFound();
        $this->patchJson("/api/jobs/{$job->id}", ['status' => 'Rejected'])->assertNotFound();
        $this->deleteJson("/api/jobs/{$job->id}")->assertNotFound();

        $this->assertSame($before, $job->fresh()->getAttributes());
    }

    public function test_someone_elses_record_looks_the_same_as_a_missing_one(): void
    {
        $job = JobApplication::factory()->create();
        $this->signIn();

        $this->assertSame(
            $this->deleteJson("/api/jobs/{$job->id}")->assertNotFound()->json(),
            $this->deleteJson('/api/jobs/999999')->assertNotFound()->json(),
        );
    }

    public function test_the_owner_cannot_be_chosen_or_changed_by_the_client(): void
    {
        $user = $this->signIn();
        $other = User::factory()->create();

        $id = $this->postJson('/api/jobs', $this->payload(['user_id' => $other->id]))
            ->assertOk()->assertJsonPath('user_id', $user->id)->json('id');
        $this->putJson("/api/jobs/{$id}", $this->payload(['user_id' => $other->id, 'id' => 77]))
            ->assertOk()->assertJsonPath('user_id', $user->id)->assertJsonPath('id', $id);
    }

    public function test_user_can_update_and_delete_own_job(): void
    {
        $job = JobApplication::factory()->for($this->signIn())->create();

        $this->putJson("/api/jobs/{$job->id}", $this->payload(['status' => 'Interview']))
            ->assertOk()
            ->assertJsonPath('status', 'Interview')
            ->assertJsonPath('company_name', 'Acme');

        $this->deleteJson("/api/jobs/{$job->id}")->assertOk();
        $this->assertDatabaseMissing('job_applications', ['id' => $job->id]);
    }

    public function test_moving_a_card_changes_only_its_stage(): void
    {
        $job = JobApplication::factory()->for($this->signIn())->create([
            'status' => 'Applied', 'notes' => 'Written on another device', 'date_applied' => '2026-01-12',
        ]);

        $this->patchJson("/api/jobs/{$job->id}", ['status' => 'Offer'])
            ->assertOk()
            ->assertJsonPath('status', 'Offer')
            ->assertJsonPath('notes', 'Written on another device')
            ->assertJsonPath('company_name', $job->company_name)
            ->assertJsonPath('date_applied', '2026-01-12');

        $this->patchJson("/api/jobs/{$job->id}", ['status' => ''])
            ->assertUnprocessable()->assertJsonValidationErrors('status');
    }

    public function test_bad_input_is_refused_on_creation_and_update(): void
    {
        $job = JobApplication::factory()->for($this->signIn())->create();
        $before = $job->fresh()->getAttributes();

        $bad = [
            'company_name' => ['', '   ', str_repeat('x', 256), ['list']],
            'position' => ['', str_repeat('x', 256)],
            'status' => ['', '   ', str_repeat('x', 51)],
            'date_applied' => ['2023-02-29', 'tomorrow', '12/01/2026', ''],
            'notes' => [str_repeat('x', 10001), ['list']],
            'application_link' => ['not a url', 'ftp://example.org/listing', 'javascript:alert(1)', 'https://example.org/'.str_repeat('x', 2048)],
        ];

        foreach ($bad as $field => $values) {
            foreach ($values as $value) {
                $body = $this->payload([$field => $value]);
                $this->postJson('/api/jobs', $body)->assertUnprocessable()->assertJsonValidationErrors($field);
                $this->putJson("/api/jobs/{$job->id}", $body)->assertUnprocessable()->assertJsonValidationErrors($field);
                $this->patchJson("/api/jobs/{$job->id}", [$field => $value])->assertUnprocessable()->assertJsonValidationErrors($field);
            }
        }

        $this->assertDatabaseCount('job_applications', 1);
        $this->assertSame($before, $job->fresh()->getAttributes());
    }

    public function test_optional_fields_can_be_left_out_or_cleared(): void
    {
        $this->signIn();
        $job = $this->postJson('/api/jobs', $this->payload(['notes' => 'x', 'application_link' => 'https://example.org/listing']))
            ->assertOk()->json();

        $this->putJson("/api/jobs/{$job['id']}", $this->payload(['notes' => '', 'application_link' => '']))
            ->assertOk()->assertJsonPath('notes', null)->assertJsonPath('application_link', null);
    }

    public function test_creation_uses_the_submitted_calendar_day_or_defaults_to_today(): void
    {
        $this->signIn();
        $withoutDate = $this->payload();
        unset($withoutDate['date_applied']);

        $this->postJson('/api/jobs', $this->payload(['date_applied' => '2024-02-29']))
            ->assertOk()->assertJsonPath('date_applied', '2024-02-29');
        $this->postJson('/api/jobs', $withoutDate)
            ->assertOk()->assertJsonPath('date_applied', today()->toDateString());
    }

    public function test_known_stages_share_one_spelling_and_custom_stages_are_kept(): void
    {
        $this->signIn();

        $this->postJson('/api/jobs', $this->payload(['status' => 'interview']))->assertOk()->assertJsonPath('status', 'Interview');
        $this->postJson('/api/jobs', $this->payload(['status' => 'Follow up']))->assertOk()->assertJsonPath('status', 'Follow up');
        $this->assertDatabaseHas('job_applications', ['status' => 'Interview']);
    }

    public function test_rows_saved_by_the_first_version_can_still_be_read_and_edited(): void
    {
        $user = $this->signIn();
        // The first version stored a full timestamp in the date column and any letter case in the stage.
        $id = DB::table('job_applications')->insertGetId([
            'user_id' => $user->id, 'company_name' => 'Old', 'position' => 'Developer', 'status' => 'applied',
            'date_applied' => '2026-05-29 10:52:05', 'created_at' => now(), 'updated_at' => now(),
        ]);

        $row = $this->getJson('/api/jobs')->assertOk()->json('0');
        $this->assertSame(['2026-05-29', 'Applied'], [$row['date_applied'], $row['status']]);

        $this->putJson("/api/jobs/{$id}", $this->payload(['date_applied' => $row['date_applied']]))
            ->assertOk()->assertJsonPath('date_applied', '2026-05-29');
    }

    public function test_deleting_an_account_deletes_its_jobs(): void
    {
        $job = JobApplication::factory()->create();

        $job->user->delete();

        $this->assertDatabaseCount('job_applications', 0);
    }
}
