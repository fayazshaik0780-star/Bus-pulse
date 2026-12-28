
# Bus Pulse – API Contracts

**Version:** 1.0  
**Base URL:** `/api`  
**Backend:** Node.js and Express.js  
**Status:** Planning

## 1. Introduction

This document defines the REST API endpoints used by the Bus Pulse application.

The backend provides APIs for:

- Authentication
- User management
- Bus management
- Driver management
- Route and stop management
- Trip management
- GPS location tracking
- Public bus tracking

## 2. General API Rules

### Base URL

Development:

`http://localhost:5000/api`

### Request Format

- Content-Type: application/json
- Use JSON request bodies.
- Use HTTP status codes correctly.
- Validate all incoming data.

### Authentication

Protected APIs require a valid access token.

Example:

`Authorization: Bearer <access_token>`

Refresh-token endpoints use the configured Secure, HttpOnly cookie.

### Standard Success Response

```json
{
  "success": true,
  "message": "Request completed successfully",
  "data": {}
}
```

### Standard Error Response

```json
{
  "success": false,
  "message": "An error occurred"
}
```

## 3. Authentication APIs

### 3.1 Register User

**Endpoint:** `POST /api/auth/register`

**Access:** Public, subject to registration policy.

Request:

```json
{
  "name": "Test User",
  "email": "user@example.com",
  "password": "StrongPassword123",
  "role": "PASSENGER"
}
```

Responsibilities:
- Validate registration data.
- Check for existing accounts.
- Hash the password using bcrypt.
- Create the user account.
- Never return the password hash.

### 3.2 Login

**Endpoint:** `POST /api/auth/login`

**Access:** Public.

Request:

```json
{
  "email": "user@example.com",
  "password": "StrongPassword123"
}
```

Responsibilities:
- Find the user.
- Verify the password using bcrypt.
- Check account status.
- Generate a short-lived access JWT.
- Create a refresh session.
- Set the refresh token in a Secure, HttpOnly cookie.

### 3.3 Get Current User

**Endpoint:** `GET /api/auth/me`

**Access:** Authenticated users.

Responsibilities:
- Verify access JWT.
- Return the current user's safe profile.
- Never expose password hashes or refresh tokens.

### 3.4 Refresh Access Token

**Endpoint:** `POST /api/auth/refresh`

**Access:** Valid refresh session.

Responsibilities:
- Validate the refresh cookie.
- Verify the stored token hash.
- Rotate the refresh token.
- Issue a new access token.
- Apply CSRF and Origin protections.

### 3.5 Logout

**Endpoint:** `POST /api/auth/logout`

**Access:** Authenticated session.

Responsibilities:
- Revoke the refresh session.
- Clear the refresh cookie.
- End the current session.

## 4. Bus Management APIs

Admin access required.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/buses | Create bus |
| GET | /api/buses | List buses |
| GET | /api/buses/:busId | Get bus details |
| PATCH | /api/buses/:busId | Update bus |
| DELETE | /api/buses/:busId | Remove or deactivate bus |

## 5. Driver Management APIs

Admin access required.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/drivers | Create driver |
| GET | /api/drivers | List drivers |
| GET | /api/drivers/:driverId | Get driver details |
| PATCH | /api/drivers/:driverId | Update driver |
| GET | /api/drivers/me/trips | Get current driver's trips |

## 6. Route and Stop APIs

Admin access required for management operations.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/routes | Create route |
| GET | /api/routes | List routes |
| GET | /api/routes/:routeId | Get route details |
| PATCH | /api/routes/:routeId | Update route |
| DELETE | /api/routes/:routeId | Remove or deactivate route |
| POST | /api/stops | Create stop |
| GET | /api/stops | List stops |
| GET | /api/stops/:stopId | Get stop details |
| PATCH | /api/stops/:stopId | Update stop |

## 7. Trip Management APIs

### 7.1 Create Trip

**Endpoint:** `POST /api/trips`

**Access:** Admin.

Request:

```json
{
  "busId": "BUS_OBJECT_ID",
  "driverId": "DRIVER_OBJECT_ID",
  "routeId": "ROUTE_OBJECT_ID",
  "scheduledStartTime": "2026-12-29T09:00:00.000Z"
}
```

### 7.2 List Trips

**Endpoint:** `GET /api/trips`

**Access:** Admin.

Supports approved filters such as status, busId, driverId and routeId.

### 7.3 Get Trip Details

**Endpoint:** `GET /api/trips/:tripId`

**Access:** Authorized users.

### 7.4 Update Trip

**Endpoint:** `PATCH /api/trips/:tripId`

**Access:** Admin.

Only permitted pre-active trip fields may be updated.

### 7.5 Start Trip

**Endpoint:** `POST /api/trips/:tripId/start`

**Access:** Assigned driver or authorized Admin according to approved policy.

Responsibilities:
- Verify the driver assignment.
- Verify the trip can be started.
- Change trip status to ACTIVE.
- Record actual start time.

### 7.6 End Trip

**Endpoint:** `POST /api/trips/:tripId/end`

**Access:** Assigned driver or authorized Admin according to approved policy.

Responsibilities:
- Verify trip status.
- Change trip status to COMPLETED.
- Record actual end time.
- Stop accepting GPS updates.

### 7.7 Cancel Trip

**Endpoint:** `POST /api/trips/:tripId/cancel`

**Access:** Authorized Admin.

Only DRAFT and SCHEDULED trips can be cancelled in the MVP.

## 8. GPS Location APIs

### 8.1 Submit GPS Location

**Endpoint:** `POST /api/trips/:tripId/location`

**Access:** Assigned authenticated driver.

Request:

```json
{
  "latitude": 15.5057,
  "longitude": 80.0499,
  "accuracy": 10,
  "recordedAt": "2026-12-29T09:15:00.000Z",
  "clientSequence": 15
}
```

Responsibilities:
- Verify driver identity.
- Verify trip assignment.
- Verify trip is ACTIVE.
- Validate latitude and longitude.
- Validate timestamp and sequence.
- Generate serverSequence.
- Save accepted location in MongoDB.
- Broadcast the saved location through Socket.IO.

### 8.2 Get Latest Location

**Endpoint:** `GET /api/trips/:tripId/location`

**Access:** Authorized users.

Returns the latest accepted location according to access policy.

## 9. Public Tracking APIs

Passenger access policy must be approved before implementation.

### 9.1 List Public Buses

**Endpoint:** `GET /api/public/buses`

Returns eligible public bus information.

### 9.2 Get Public Trip Details

**Endpoint:** `GET /api/public/trips/:tripId`

Returns approved public trip information.

### 9.3 Get Public Trip Location

**Endpoint:** `GET /api/public/trips/:tripId/location`

Returns the latest approved public location.

Public responses must not contain private driver information.

## 10. Socket.IO Events

### Client to Server

`trip:join`

Requests permission to subscribe to a trip room.

`trip:leave`

Leaves a trip room.

The server must verify authorization before allowing room membership.

### Server to Client

`trip:location`

Example payload:

```json
{
  "tripId": "TRIP_OBJECT_ID",
  "latitude": 15.5057,
  "longitude": 80.0499,
  "accuracy": 10,
  "recordedAt": "2026-12-29T09:15:00.000Z",
  "serverSequence": 15
}
```

Only sanitized, authorized location information should be broadcast.

## 11. HTTP Status Codes

| Status | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 400 | Invalid request |
| 401 | Authentication required |
| 403 | Access forbidden |
| 404 | Resource not found |
| 409 | Resource conflict |
| 422 | Validation failure |
| 500 | Internal server error |
| 503 | Service unavailable |

## 12. API Security Rules

1. Validate all request bodies and parameters.
2. Authenticate protected API requests.
3. Apply role-based authorization.
4. Restrict drivers to their assigned trips.
5. Reject GPS updates for inactive trips.
6. Protect refresh-token cookies.
7. Authorize Socket.IO room subscriptions.
8. Never expose password hashes or refresh tokens.
9. Return sanitized public tracking information.
10. Use environment variables for secrets.

## 13. Pending API Decisions

The team must confirm:

1. Passenger authentication or anonymous tracking.
2. Driver identity reference.
3. Exact API access permissions.
4. Trip creation and scheduling rules.
5. Location history access.
6. GPS sequence and timestamp validation rules.
7. Whether bus and route deletion should be soft deletion.
8. Final response and error formats.

---

**Document Status:** Initial API contract for team review. Endpoint permissions, schemas and payload details must be finalized before implementation.
