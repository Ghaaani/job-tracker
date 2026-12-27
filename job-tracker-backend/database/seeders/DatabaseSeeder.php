<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use RuntimeException;

/**
 * One demo account with invented applications, for trying the board locally.
 */
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        if (app()->isProduction()) {
            throw new RuntimeException('The demo account has a public password. It is never created in production.');
        }

        $user = User::firstOrCreate(
            ['email' => 'demo@example.com'],
            ['name' => 'Demo Account', 'password' => 'demo-password'],
        );

        if ($user->jobApplications()->exists()) {
            return;
        }

        foreach ([
            ['Atlas Atelier', 'Junior web developer', 'Applied', 2, 'Portfolio attached. Ask about the team size.', '/atlas-atelier'],
            ['Riverside Books', 'Frontend developer', 'Applied', 5, null, '/riverside-books'],
            ['Nordlicht Software', 'Ausbildung Fachinformatiker', 'Applied', 6, 'Cover letter in German. Start in September.', '/nordlicht'],
            ['Oak Studio', 'React developer', 'Interview', 12, "Video call on Thursday at 10:00.\nPrepare two case studies.", '/oak-studio'],
            ['Cedar Health', 'Full-stack trainee', 'Interview', 16, 'Second round, with the lead developer.', null],
            ['Indigo Lab', 'Laravel developer', 'Offer', 27, 'Reply by the end of the month. Check the start date.', '/indigo-lab'],
            ['Coast & Pine', 'WordPress developer', 'Rejected', 33, 'Feedback: more testing experience.', null],
        ] as [$company, $position, $status, $daysAgo, $notes, $path]) {
            $day = today()->subDays($daysAgo);
            $job = $user->jobApplications()->make([
                'company_name' => $company,
                'position' => $position,
                'status' => $status,
                'date_applied' => $day->toDateString(),
                'notes' => $notes,
                'application_link' => $path ? 'https://example.org/jobs'.$path : null,
            ]);
            // As if each one had been added on the day it was sent, so sorting has something to show.
            $job->forceFill(['created_at' => $day->setTime(9, 0)])->save();
        }
    }
}
