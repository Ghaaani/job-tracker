# Deployment

The API and the dashboard are two services. A finished build or an "active" service only shows that the process started. The checks at the end show that the app works.

## API settings

Set these in the host's own environment settings. Never commit their values.

| Variable | Production value |
| --- | --- |
| `APP_ENV`, `APP_DEBUG` | `production`, `false` |
| `APP_KEY` | From `php artisan key:generate --show`. Keep it the same across deployments. |
| `APP_URL` | The API's public `https://` address |
| `CORS_ALLOWED_ORIGINS` | The dashboard's address, without a trailing slash. Separate several with commas. |
| `SANCTUM_TOKEN_EXPIRATION` | Minutes that a login lasts. 43200, or 30 days, if left out. |
| `DB_CONNECTION` and the `DB_*` values | The production database, see below |
| `LOG_CHANNEL` | `stderr` on hosts that collect output |

On Railway, set the service's root directory to `job-tracker-backend`. A service that points at the repository root cannot build.

## Database

A container's own disk is usually emptied by a new deployment. SQLite there loses every account and application. Use one of these:

- **A managed MySQL database.** Better once more than one person uses the app, because the host can back it up.
- **SQLite on a mounted volume.** Set `DB_DATABASE` to a file on the volume. Copy that file for a backup while the app is stopped.

Back up before every deployment that has a new migration. Never run `migrate:fresh` or `migrate:refresh` on real data, because both delete it.

## Order

1. Back up the database.
2. Deploy the API and run `php artisan migrate --force`.
3. Check that `GET /up` answers 200 and that `GET /api/jobs` answers 401.
4. Build the dashboard with `VITE_API_URL` set to the API's address, ending in `/api`. See [hosting](../job-tracker-frontend/README.md#hosting).
5. Run the checks below.

## Checks after a deployment

- Register two test accounts and add an application in each. Neither shows the other's.
- Edit, move, search and delete. Refresh after each and confirm the result stayed.
- Restart or redeploy the API and confirm that both accounts and their applications are still there.
- Log out and confirm that `/dashboard` returns to the login page.
- Delete the test records.

## Going back

Redeploy the previous commit of the service that failed. The version of December 27, 2026 has no new migration, so the version before it runs on the same database.
