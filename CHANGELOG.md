# Changelog

## 1.1.0, December 27, 2026

Tested locally and in GitHub Actions. Not deployed yet.

**Security**

- Limits on login and registration attempts, and logins that end after 30 days.
- Another account's record now answers "not found" instead of "unauthorized".
- Only listed addresses may call the API from a browser. Set `CORS_ALLOWED_ORIGINS` when the dashboard has its own host.
- New passwords need 8 characters. Existing ones keep working.
- Updated packages with published advisories: 17 on the server and 19 in the dashboard.
- Removed the `/api/test` route left from debugging. `GET /api/user` replaces it.

**Fixed**

- Opening `/api/jobs` in a browser answered 500 instead of 401.
- Logging in failed when the dashboard and the API shared one address.
- A failed load looked like an empty account. It now says so and offers to try again.
- A stopped server was reported as a wrong password.
- A double click could save an application twice.
- Moving a card could overwrite notes edited on another device.
- An update could store a date in the format it was typed in, such as "01/12/2026". Only calendar days as `YYYY-MM-DD` are accepted now.

**Changed**

- New design, with the applications first and the form in a dialog. A phone opens on the list.
- The stage can be changed on every card without dragging.
- The dashboard is split into small components, and the API checks input in one place.
- Browser tests with two accounts, four screen sizes and accessibility rules. The API tests also run on MySQL.
- Removed unused files from the Laravel and Vite starter projects.

## 1.0.0, December 19, 2026

- Board and list views, stage filters, editable dates, charts, tests and documentation.
