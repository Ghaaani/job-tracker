# Job Tracker

Track job applications from the first submission to an offer or rejection. Each account has a personal board with searchable cards, notes, links and charts. Drag a card to another stage or change its status in the edit form.

**Built with** Laravel 12 and Sanctum for the API, React 19, Vite, Tailwind CSS and Recharts for the dashboard, and SQLite or MySQL for storage. Backend and frontend tests run on every push.

[How to use the board](docs/CONTEXT.md) · [API and data model](job-tracker-backend/README.md) · [Dashboard and deployment](job-tracker-frontend/README.md) · [Automated checks](.github/workflows/tests.yml)

![Dashboard with four fictional applications grouped by stage](docs/dashboard.jpg)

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

Open the URL printed by Vite, usually [127.0.0.1:5173](http://127.0.0.1:5173). The dashboard uses [the local API](http://127.0.0.1:8000/api/jobs) in development. An unauthenticated JSON request to the jobs endpoint should return 401.

## Try the workflow

1. Choose **Register**, create a test account and wait for the dashboard.
2. Enter a company and position. Add notes or a posting URL, then choose **Create Job**.
3. Switch to **List**. Edit the application date and change the stage to **Interview**. Save, then expand **Application analytics**. Refresh the page and confirm the card, counts and charts reflect the change.
4. Search by company or position, filter by stage or sort by creation time and company. Filters affect both **Board** and **List**. Click a stage total for a shortcut. The summary counts and charts cover the whole account.
5. Sign out when finished. Logout revokes all tokens for that account, including tokens on other devices.

## How the app fits together

The browser submits JSON through [Axios](job-tracker-frontend/src/api.js). Laravel Sanctum authenticates the bearer token. The [jobs controller](job-tracker-backend/app/Http/Controllers/JobApplicationController.php) scopes records to the signed-in user and stores them in the configured database. SQLite needs no separate server, and MySQL is also configurable.

| If you are changing… | Start here | Check with |
| --- | --- | --- |
| Registration, sessions or job access | [API routes](job-tracker-backend/routes/api.php) | `php artisan test` in the backend |
| Status names and calendar dates | [Board helpers](job-tracker-frontend/src/jobs.js) | `npm test` in the frontend |
| Cards, filters and charts | [Dashboard](job-tracker-frontend/src/components/Dashboard.jsx) | `npm run lint`, `npm run build` and the workflow above |

## Running outside localhost

A production build uses `/api` on the same origin unless you set `VITE_API_URL` **before building**. For a separately hosted API, set the complete HTTPS URL ending in `/api`. See [host configuration](job-tracker-frontend/README.md#hosting) before upgrading an existing deployment. Keep all local environment files and access tokens out of source control.

Future work includes job-description analysis and generating application documents. The current app tracks applications and does not submit them to employers.

## License

Released under the [MIT License](LICENSE).
