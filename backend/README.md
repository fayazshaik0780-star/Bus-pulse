# BusPulse backend

Express and Mongoose API for the existing BusPulse Admin web app, with JWT authentication and Socket.IO trip tracking.

## Configure and run

1. Install Node.js 20 or newer.
2. Copy `.env.example` to `.env`.
3. For normal mode, set `MONGODB_URI` to the connection string supplied by the database team. The server connects to that URI and does not create a cluster. Mongo mode is the default.
4. Set `JWT_SECRET` to a private random value at least 32 characters long. No secret is included in this repository.
5. Set `ADMIN_ORIGINS` to the exact Admin frontend origin or comma-separated origins.
6. Provision an initial Admin account by supplying `ADMIN_SEED_NAME`, `ADMIN_SEED_EMAIL`, and a strong `ADMIN_SEED_PASSWORD` to `npm run seed:admin`. The script refuses to replace an existing account.
7. Run `npm start` (or `npm run dev` during development).

For production, use HTTPS and set `COOKIE_SECURE=true`.

## Temporary sample-data mode

Sample mode uses an in-memory store with synthetic bus, driver, route, stop, and trip records. It does not connect to MongoDB, and the sample records reset whenever the server restarts. Start it from `backend` with:

```sh
DATA_MODE=sample SAMPLE_ADMIN_EMAIL=admin@sample.buspulse.local SAMPLE_ADMIN_PASSWORD=LocalSampleAdmin@12345 npm start
```

The command reads `JWT_SECRET` from the existing `backend/.env`. Sample mode binds only to `127.0.0.1`. Sign in with the sample email and password above, then use the Admin API as usual. To disable sample mode, stop the process and run `npm start` with no `DATA_MODE=sample`; normal mode then requires the team-provided `MONGODB_URI`.

## Admin API

API base: `/api`. Successful responses use `{ "success": true, "message": "...", "data": ... }`. Errors expose a user-safe `error.message`, which matches the Admin frontend’s Axios handling. Protected endpoints use `Authorization: Bearer <accessToken>`; login and refresh tokens are delivered as an HttpOnly cookie.

| Method | Endpoint | Access |
| --- | --- | --- |
| POST | `/auth/login` | Public; active Admin credentials |
| POST | `/auth/refresh` | Refresh cookie |
| POST | `/auth/logout` | Refresh cookie |
| GET | `/auth/me` | Active Admin |
| GET | `/admin/dashboard` | Admin |
| GET, POST | `/buses`, `/drivers`, `/stops`, `/routes` | Admin |
| GET, PATCH | `/buses/:id`, `/drivers/:id`, `/stops/:id`, `/routes/:id` | Admin |
| GET, POST | `/trips` | Admin |
| GET, PATCH | `/trips/:id` | Admin |
| POST | `/trips/:id/cancel` | Admin |
| GET | `/trips/:id/location/latest` | Admin |
| GET | `/public/buses`, `/public/trips/:id` | Public sanitized snapshot |

The shared driver workflow is also supported for trip start/end and GPS input: `POST /trips/:id/start`, `/trips/:id/end`, and `/trips/:id/location` require the assigned active Driver account/profile.

## Socket.IO

Clients authenticate with `{ auth: { token: accessToken } }`. The Admin frontend’s `tracking:join` and `tracking:leave` events accept `{ tripId }`. Accepted persisted location updates are broadcast to that trip room as `bus:location` with `{ tripId, latitude, longitude, recordedAt, serverSequence }`.

## Data and rules

- Admin accounts are provisioned by an operator; public Admin registration is not exposed.
- Bus numbers/registrations, driver emails/employee codes, route codes, and trip numbers are unique.
- Stops validate latitude/longitude; routes require distinct existing stops in order.
- Trips require an available bus, active driver, active route, and no other scheduled/active assignment for that bus or driver.
- Only draft/scheduled trips can be edited or cancelled by Admin. Assigned drivers start scheduled trips and end active trips.
- Driver profiles link to an existing `DRIVER` User account by email when one exists. The Admin form itself does not create driver credentials.
- Public tracking responses contain bus/route/stops/location data and omit driver information.

## Tests

Run `npm test`. The suite exercises request validation, auth/role behavior, response contracts, protected endpoints, and tracking event names. Database-backed CRUD needs the database team’s URI and is not run against a locally created database.
