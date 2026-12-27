# Job Tracker API

[Start both services](../README.md#start-locally) · [Routes](routes/api.php) · [Authentication](app/Http/Controllers/AuthController.php) · [Applications](app/Http/Controllers/JobApplicationController.php) · [Deployment](../docs/DEPLOYMENT.md)

Send JSON. All paths below include the Laravel API prefix. After login, send the returned token in `Authorization: Bearer <token>`. Every answer under `/api` is JSON, including errors.

| Method and route | Input | Success |
| --- | --- | --- |
| `POST /api/register` | Name, unique email and password (8 to 72 characters) | 201 and a user. Log in separately to obtain a token. |
| `POST /api/login` | Email and password | 200 with `user`, `token` and `token_type` |
| `GET /api/user` | Bearer token | 200 and the current user |
| `GET /api/jobs` | Bearer token | 200 and the current user's records, newest first |
| `POST /api/jobs` | Bearer token and application fields | 200 and the new record |
| `PUT /api/jobs/{id}` | Bearer token and all required fields, including the application date | 200 and the updated record |
| `PATCH /api/jobs/{id}` | Bearer token and only the fields to change | 200 and the updated record |
| `DELETE /api/jobs/{id}` | Bearer token | 200 and a deletion message |
| `POST /api/logout` | Bearer token | 200 after revoking every token belonging to that user |
| `GET /up` | None | 200 when the app runs and reaches its database |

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

| Field | Rule |
| --- | --- |
| `company_name`, `position` | Required, up to 255 characters |
| `status` | Required, up to 50 characters. Applied, Interview, Offer and Rejected are the standard stages, in any letter case. Other names are kept as custom stages. |
| `date_applied` | A calendar day as `YYYY-MM-DD`. On creation, leave it out to use the server's current date. |
| `notes` | Optional, up to 10,000 characters |
| `application_link` | Optional HTTP or HTTPS address, up to 2,048 characters |

The owner is always the signed-in user. A `user_id` in the request is ignored.

## Errors

| Status | Meaning |
| --- | --- |
| 401 | The token is missing, invalid or older than 30 days, or the login is wrong |
| 404 | No such record in this account. Another account's record gives the same answer. |
| 422 | Rejected input, with an `errors` object keyed by field |
| 429 | Too many requests. `Retry-After` gives the seconds to wait. |

Limits per minute: 5 logins for one email from one address and 30 from one address in total, 10 registrations from one address, and 120 other requests per user.

## Data model

`users` has many `job_applications`. The foreign key deletes a user's applications with the user. The [model](app/Models/JobApplication.php) gives known stages one spelling and keeps the date as a plain day, also for rows that the first version saved with a time.

## Checks

```sh
php artisan route:list --path=api
composer lint
php artisan test
```

The tests use an in-memory SQLite database. The workflow runs them on MySQL 8.4 too.
