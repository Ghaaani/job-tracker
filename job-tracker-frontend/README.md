# Job Tracker dashboard

[Local setup](../README.md#start-locally) · [API contract](../job-tracker-backend/README.md) · [Environment example](.env.example)

The React app uses Vite, Tailwind CSS, React Router, Axios, Recharts and @hello-pangea/dnd. The login page loads first. The dashboard, drag-and-drop controls and charts load when an authenticated user visits `/dashboard`.

## Where to make changes

- [Login](src/components/Login.jsx) performs registration and then logs in. [App](src/App.jsx) guards routes. [main.jsx](src/main.jsx) mounts the shared notifications once.
- [The API client](src/api.js) adds the bearer token kept by [session](src/session.js) in local storage. A 401 on a signed-in request ends the session and returns to the login page. Avoid exposing tokens in screenshots or logs.
- [useJobs](src/hooks/useJobs.js) loads the applications and holds every way to change them. [errors](src/errors.js) turns a failed request into a sentence and a message per field.
- [Dashboard](src/components/Dashboard.jsx) puts the page together: [stage totals](src/components/StageSummary.jsx), [search and sort](src/components/Toolbar.jsx), [board](src/components/Board.jsx), [list](src/components/JobList.jsx), [form](src/components/JobForm.jsx) and [charts](src/components/Analytics.jsx). Board and list share one [card](src/components/JobCard.jsx).
- [Board helpers](src/jobs.js) hold the logic without a page: stages, dates, search, sorting and form checks. Custom stages get their own columns and chart entries.
- [index.css](src/index.css) holds the colors, including one set per stage.

## Hosting

| Environment | API base when no override is set |
| --- | --- |
| Vite development server | `http://127.0.0.1:8000/api` |
| Built dashboard, including preview | `/api` on the frontend origin |

For separate hosts, copy `.env.example` to `.env.local` and change `VITE_API_URL` locally. In deployment, configure the build environment directly, for example `VITE_API_URL=https://api.example.org/api`. Vite includes these variables in browser code. Keep secrets on the server. List the frontend's address in the API's `CORS_ALLOWED_ORIGINS`. The [deployment guide](../docs/DEPLOYMENT.md) has the full order.

Run `npm run build`, serve `dist/`, and route browser navigations such as `/dashboard` to `index.html`. When sharing an origin, route `/api/*` to Laravel before applying the browser fallback. Rebuild after changing the API URL.

## Checks

```sh
npm ci
npm run lint
npm test
npm run build
```

The browser tests start the real API and the built dashboard, with their own SQLite file. Install the backend first, then:

```sh
npx playwright install chromium
npm run test:e2e
```

They cover the whole workflow, two accounts that must not reach each other's records, failed requests, and four screen sizes with automated accessibility rules. Each push uploads their pictures as `browser-test-results` on the workflow run.

If a login works but the applications can't be loaded, inspect the response of `GET /api/jobs`. HTML usually means that a frontend fallback intercepted the API route. A blocked request with a CORS message means that the dashboard's address is missing from `CORS_ALLOWED_ORIGINS`.
