# Job Tracker dashboard

[Local setup](../README.md#start-locally) · [API contract](../job-tracker-backend/README.md) · [Environment example](.env.example)

The React app uses Vite, Tailwind CSS, React Router, Axios, Recharts and @hello-pangea/dnd. The login page loads first. The dashboard, drag-and-drop controls and charts load when an authenticated user visits `/dashboard`.

## Where to make changes

- [Login](src/components/Login.jsx) performs registration and then logs in. [App](src/App.jsx) guards routes. [main.jsx](src/main.jsx) mounts the shared notifications once.
- [The API client](src/api.js) adds the bearer token from local storage. A 401 outside login and registration clears it and returns to sign-in. Avoid exposing tokens in screenshots or logs.
- [Dashboard](src/components/Dashboard.jsx) fetches cards, manages edits and filters, and saves stage changes. Both drag-and-drop and the **Edit** form can change a stage.
- [Board helpers](src/jobs.js) normalize case and surrounding spaces on known statuses. Custom stages get their own columns and chart entries. The date helper keeps a calendar day intact across time zones.

## Hosting

| Environment | API base when no override is set |
| --- | --- |
| Vite development server | `http://127.0.0.1:8000/api` |
| Built dashboard, including preview | `/api` on the frontend origin |

For separate hosts, copy `.env.example` to `.env.local` and change `VITE_API_URL` locally. In deployment, configure the build environment directly, for example `VITE_API_URL=https://api.example.org/api`. Vite includes these variables in browser code. Keep secrets on the server. Allow the frontend origin and authorization header in the API's CORS configuration.

Run `npm run build`, serve `dist/`, and route browser navigations such as `/dashboard` to `index.html`. When sharing an origin, route `/api/*` to Laravel before applying the browser fallback. Rebuild after changing the API URL.

## Checks

```sh
npm ci
npm run lint
npm test
npm run build
```

If login works but a board appears empty, clear the search and status filters, then inspect the response status for `GET /api/jobs`. A response containing HTML usually means a frontend fallback intercepted the API route. A connection error often means the API server is stopped or the port differs from the configured URL.
