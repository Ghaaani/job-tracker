# Job Tracker API

[Start both services](../README.md#start-locally) · [Routes](routes/api.php) · [Authentication](app/Http/Controllers/AuthController.php) · [Applications](app/Http/Controllers/JobApplicationController.php)

Send JSON with `Accept: application/json` and `Content-Type: application/json`. All paths below include the Laravel API prefix. After login, send the returned token in `Authorization: Bearer <token>` on authenticated requests.

| Method and route | Input | Success |
| --- | --- | --- |
| `POST /api/register` | Name, unique email and password (minimum six characters) | 201 and a user. Log in separately to obtain a token. |
| `POST /api/login` | Email and password | 200 with `user`, `token` and `token_type` |
| `GET /api/test` | Bearer token | Current user |
| `GET /api/jobs` | Bearer token | Current user's records, newest first |
| `POST /api/jobs` | Bearer token and application fields | 200 and the new record |
| `PUT /api/jobs/{id}` | Bearer token and required fields including the application date | 200 and the updated record |
| `DELETE /api/jobs/{id}` | Bearer token | 200 and a deletion message |
| `POST /api/logout` | Bearer token | 200 after revoking every token belonging to that user |

## Application payload

```json
{
  "company_name": "Example Studio",
  "position": "Frontend developer",
  "status": "Interview",
  "date_applied": "2026-06-03",
  "notes": "Prepare a short portfolio walkthrough.",
  "application_link": "https://example.org/jobs/42"
}
```

Company and position are required strings up to 255 characters each. Status is a required string up to 50 characters. Use Applied, Interview, Offer or Rejected to appear in the standard summaries. The board accepts custom stages too. Notes and the HTTP or HTTPS URL are optional and nullable. The server supplies `user_id`. On creation, send a calendar day in `YYYY-MM-DD` format or omit it to use the server's current date. Preserve it on updates.

## Failures and tests

A missing or invalid token returns 401. Updates and deletions return 403 for another user's application and 404 for an absent ID. Validation returns 422 with an `errors` object keyed by field.

```sh
php artisan route:list --path=api
php artisan test
```

[Feature tests](tests/Feature/) exercise account creation, token revocation, per-user isolation, validation and application dates. [PHPUnit](phpunit.xml) uses an in-memory SQLite database. Run tests in a development environment without externally forced database credentials. If changing database drivers, update the local `.env`, run `php artisan config:clear` and migrate the intended database.
