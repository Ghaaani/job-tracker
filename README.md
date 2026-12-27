# Job Tracker

Track job applications from the first submission to an offer or rejection. Each account has a personal board with searchable cards, notes, links and charts. Drag a card to another stage, or change its stage from the card itself.

**Built with** Laravel 12 and Sanctum for the API, React 19, Vite, Tailwind CSS and Recharts for the dashboard, and SQLite or MySQL for storage. API, unit and browser tests run on every push, on both databases.

[How to use the board](docs/CONTEXT.md) · [API and data model](job-tracker-backend/README.md) · [Dashboard](job-tracker-frontend/README.md) · [Deployment](docs/DEPLOYMENT.md) · [Security](docs/SECURITY.md) · [Roadmap](docs/ROADMAP.md) · [Changes](CHANGELOG.md)

![Board with seven fictional applications in four stages](docs/dashboard.jpg)

<img src="docs/phone.jpg" width="260" alt="The same applications as a list on a phone">

## Start locally

Use two terminals from the repository root. The tested setup uses PHP 8.4 with PDO SQLite, Composer 2, Node.js 24 and npm. Commands below assume a fresh checkout. Keep existing environment files and application keys when upgrading.

**Terminal 1** starts the Laravel 12 API with an empty SQLite database.

```sh
cd job-tracker-backend
php -r "copy('.env.example', '.env'); touch('database/database.sqlite');"
composer install
php artisan key:generate
php artisan migrate
php artisan serve --host=127.0.0.1 --port=8000
```

**Terminal 2** starts the React 19 dashboard.

```sh
cd job-tracker-frontend
npm ci
npm run dev -- --host 127.0.0.1
```

Open the URL printed by Vite, usually [127.0.0.1:5173](http://127.0.0.1:5173). The dashboard uses [the local API](http://127.0.0.1:8000/api/jobs) in development. Opening that address in a browser should answer 401, because it needs a login.

To start with a filled board, run `php artisan db:seed` in the backend and log in as `demo@example.com` with the password `demo-password`. The command refuses to run in production.

## Try the workflow

1. Choose **Register**, create a test account and wait for the board.
2. Choose **Add application** and enter a company and position. Notes and a link to the job are optional.
3. Change the stage on the card to **Interview**, or drag the card there. Expand **Application analytics**. Refresh the page and confirm the card, totals and charts reflect the change.
4. Search by company or position, press a stage total to filter, or sort by creation time and company. Filters affect both **Board** and **List**. The totals and charts cover the whole account.
5. Log out when finished. This ends the account's sessions on every device.

## How the app fits together

The browser submits JSON through [Axios](job-tracker-frontend/src/api.js). Laravel Sanctum authenticates the bearer token. The [jobs controller](job-tracker-backend/app/Http/Controllers/JobApplicationController.php) starts every query from the signed-in user's own records and stores them in the configured database. SQLite needs no separate server, and MySQL is also configurable.

| If you are changing… | Start here | Check with |
| --- | --- | --- |
| Registration, sessions or job access | [API routes](job-tracker-backend/routes/api.php) | `php artisan test` in the backend |
| Accepted fields and their limits | [Request rules](job-tracker-backend/app/Http/Requests/JobApplicationRequest.php) | `php artisan test` in the backend |
| Stage names, dates, search and sorting | [Board helpers](job-tracker-frontend/src/jobs.js) | `npm test` in the frontend |
| Loading and saving applications | [useJobs](job-tracker-frontend/src/hooks/useJobs.js) | `npm run test:e2e` in the frontend |
| Cards, forms and charts | [Components](job-tracker-frontend/src/components) | `npm run lint` and `npm run test:e2e` |

## Where this is going

Job Tracker is version 1 of a larger project, AI Career Assistant. Job-description analysis, CV matching and document generation are [planned](docs/ROADMAP.md) and not built yet. The current app tracks applications and does not submit them to employers.

## License

Released under the [MIT License](LICENSE). The Schibsted Grotesk font is included under the [SIL Open Font License](job-tracker-frontend/public/fonts/OFL.txt).
