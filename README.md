# IndieKonnect Member Profile Portal

Complete React + Vite source, updated from the supplied member-profile workflow.

## Quick start

```sh
npm install
cp .env.example .env
npm run dev
```

Production build: `npm run build`.

## API configuration

The member-profile API keeps the original `/api/member-profile/*` routes by default. Set
`VITE_API_BASE_URL` to your deployed Laravel API base URL when the frontend runs
on a different origin. For example, if your deployment uses the IndieKonnect backend
prefix, set `VITE_API_BASE_URL=https://www.indiekonnect.com/backend/api`.

The header uses the separate public `GET https://www.indiekonnect.com/backend/api/logo`
endpoint (configurable with `VITE_LOGO_API_URL`). It accepts the response structure
`{ "success": true, "data": { "logo": "..." } }` and displays an IK text fallback
when the API or image is unavailable. No member token is sent to the logo
endpoint.

Ensure Laravel's CORS configuration permits the frontend origin and the existing
`X-Member-Token` request header if they are hosted on different origins.

## Source files

- `src/App.jsx`: root layout, existing session handling and submission result.
- `src/api.js`: existing APIs and English error messages, plus the logo API.
- `src/index.css`: IndieKonnect theme, Poppins, responsive styles (plain CSS).
- `src/components/Header.jsx`: dynamic logo, member ID and sign-out.
- `src/components/ui.jsx`: shared fields, alerts, read-only rows and action hook.
- `src/pages/Start.jsx`: BA ID, contact choice and OTP verification.
- `src/pages/Portal.jsx`: profile progress and section navigation.
- `src/sections/`: Personal, Contact, Identity, Bank, Location and Review.

The original member-profile routes, token header, OTP requirements, field names,
review declarations and server-provided field editability are retained. The
frontend displays values as returned by the server without attempting to unmask
them. Validation failures have an English frontend message. Backend authorization,
verification, and validation remain server-side responsibilities; no backend changes
are included.

## Verification

The source was checked for relative import references and API request paths. The
live backend was not called. Dependency installation and a Vite production build
must be run in your development environment (npm packages were not available
in the authoring environment's local cache).
