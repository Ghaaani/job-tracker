# Security

## What protects the data

- **Login:** every `/api/jobs` route needs a Sanctum bearer token. Tokens are stored hashed, last 30 days and are all revoked at logout.
- **Ownership:** each query starts from the signed-in user's records. Another account's record answers 404, the same as a missing one. The owner never comes from the request.
- **Passwords:** hashed with bcrypt. New passwords need at least 8 characters.
- **Guessing:** login and registration have request limits. A wrong password and an unknown email give the same answer.
- **Input:** the server checks type, length, date and link format. Only HTTP and HTTPS links are stored or shown.
- **Browsers:** only origins in `CORS_ALLOWED_ORIGINS` may read the API. No cookie is used, so there is no cross-site request to forge.
- **Packages:** a weekly workflow compares the locked versions with published advisories.

Tests for these points are in [the API tests](../job-tracker-backend/tests/Feature) and [the browser tests](../job-tracker-frontend/e2e).

## Known limits

- The token is in the browser's local storage. A script injected into the page could read it. The dashboard inserts no raw HTML, and a host should add a Content Security Policy.
- Email addresses are not confirmed, and registration tells whether an address is already used.
- There is no password reset, password change, data export or account deletion yet. They come before a public launch, see the [roadmap](ROADMAP.md).
- The request limits by address rely on the host's proxy. Without a proxy in front, a caller can forge that address, though the limit per email and address still slows one source.
- Notes are stored as plain text in the database. Protect its backups.

## Reporting a problem

Use **Report a vulnerability** on the repository's Security tab if it is available. Otherwise open an issue that asks for a private contact, without the details.
