
# Bus Pulse – System Architecture

**Version:** 1.0  
**Date:** 28 December 2026  
**Project:** Smart Bus Tracking System

## 1. Project Overview

Bus Pulse is a real-time bus tracking application that allows passengers to track buses on a map using live GPS locations.

The system provides three main user roles:

- Admin – manages buses, drivers, routes and trips.
- Driver – logs in, views assigned trips and shares GPS location during an active trip.
- Passenger – views eligible bus trips and tracks bus locations.

## 2. Technology Stack

### Frontend
- React.js
- React Router
- Tailwind CSS
- Axios
- Socket.IO Client
- Leaflet
- OpenStreetMap

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcrypt
- Socket.IO

## 3. System Architecture

The application follows a frontend-backend architecture.

1. React provides the user interface.
2. Express handles HTTP API requests.
3. MongoDB stores application data.
4. JWT handles user authentication.
5. Socket.IO delivers real-time bus location updates.
6. Leaflet displays bus locations on the map.

## 4. User Roles and Permissions

### Admin
- Register and manage drivers.
- Create and manage buses.
- Create routes and stops.
- Schedule and assign trips.
- Monitor trip information.

### Driver
- Log in securely.
- View assigned trips.
- Start an assigned trip.
- Share GPS location during an active trip.
- End an active trip.

### Passenger
- View eligible trips.
- Select a bus to track.
- View the latest available bus location.
- Receive real-time location updates.

Passenger access policy requires team approval.

## 5. Authentication and Authorization

Authentication is mandatory for Admin and Driver accounts.

The authentication system uses:

- bcrypt for password hashing.
- JWT access tokens.
- Short-lived access tokens stored in frontend memory.
- Refresh tokens stored in Secure, HttpOnly cookies.
- Hashed refresh-session records in MongoDB.
- Refresh token rotation.
- Logout to revoke the refresh session.
- Authentication middleware to validate requests.
- Role-based middleware to check permissions.

Cookie-based endpoints must include appropriate CSRF and Origin protections.

## 6. Trip Lifecycle

The MVP trip states are:

- DRAFT
- SCHEDULED
- ACTIVE
- COMPLETED
- CANCELLED

A trip can move from DRAFT to SCHEDULED and then ACTIVE to COMPLETED.

DRAFT or SCHEDULED trips may be cancelled.

Only the assigned driver can start or end their trip, subject to authorization.

Trip start, end and cancel operations use dedicated POST action endpoints.

## 7. GPS Tracking Workflow

The GPS tracking process works as follows:

1. Driver logs in.
2. Driver views an assigned trip.
3. Driver starts the trip.
4. Backend verifies that the driver is assigned and the trip is ACTIVE.
5. Driver browser requests GPS permission.
6. Browser obtains GPS coordinates.
7. Driver application sends location data to the backend.
8. Backend validates the location and saves accepted data in MongoDB.
9. Backend broadcasts the accepted location through Socket.IO.
10. Passenger application receives and displays the bus location.

GPS tracking depends on the driver's browser running and location permission being granted.

Background tracking is not guaranteed.

## 8. Real-Time Communication

Socket.IO is used for real-time location updates.

- Driver sends GPS data through the REST API.
- Backend validates and stores accepted location data.
- Backend broadcasts updates to authorized trip subscribers.
- Passenger receives updates and moves the bus marker on the map.

The driver application must not send GPS coordinates directly to passenger applications.

Socket.IO room membership must be authorized by the backend.

## 9. Database Architecture

MongoDB is the primary database.

Proposed collections:

- users
- driverProfiles
- buses
- routes
- stops
- trips
- locations
- refreshSessions
- auditLogs

### Relationships

- A User may have a DriverProfile.
- A Bus can have multiple trips over time.
- A Driver can have multiple trips.
- A Route can have multiple trips.
- A Trip can have multiple location records.
- A Trip references its assigned bus, driver and route.

The team must confirm whether a trip's driverId references a User or a separate DriverProfile before finalizing the models.

## 10. Backend Architecture

The backend follows a modular Express.js structure.

- config – database and environment configuration.
- controllers – handles incoming API requests.
- middleware – authentication, authorization and error handling.
- models – Mongoose database models.
- routes – API endpoint definitions.
- services – business logic.
- sockets – Socket.IO configuration and events.
- validators – request validation.
- utils – reusable helper functions.

## 11. API Structure

### Authentication
- POST /api/auth/register
- POST /api/auth/login
- GET /api/auth/me
- POST /api/auth/refresh
- POST /api/auth/logout

### Admin and Management
- Bus management endpoints.
- Driver management endpoints.
- Route and stop management endpoints.
- Trip creation and assignment endpoints.

### Trip
- POST /api/trips
- GET /api/trips
- GET /api/trips/:tripId
- PATCH /api/trips/:tripId
- POST /api/trips/:tripId/start
- POST /api/trips/:tripId/end
- POST /api/trips/:tripId/cancel
- GET /api/drivers/me/trips

### GPS Location
- POST /api/trips/:tripId/location
- GET /api/trips/:tripId/location

### Public Tracking
- GET /api/public/buses
- GET /api/public/trips/:tripId
- GET /api/public/trips/:tripId/location

Exact endpoint parameters and passenger access rules must be finalized in the API contract.

## 12. Location Validation and Privacy

The backend must validate:

- Driver authentication.
- Driver-trip assignment.
- Active trip status.
- Latitude and longitude.
- Location timestamps.
- Client sequence numbers.

Accepted location data must be persisted before broadcasting.

Passenger tracking responses must not expose private driver information such as phone numbers, email addresses or authentication details.

Location history retention must be approved by the team before implementing automatic deletion.

## 13. Frontend Architecture

The frontend is divided into:

- components – reusable UI components.
- pages – Admin, Driver, Passenger and Authentication pages.
- services – API and Socket.IO communication.
- context – shared authentication state.
- hooks – reusable React logic.
- routes – application navigation.
- utils – reusable helper functions.
- styles – global styling.

## 14. Security Requirements

- Hash passwords using bcrypt.
- Validate JWT access tokens.
- Enforce role-based access control.
- Protect private APIs.
- Validate all incoming request data.
- Restrict driver GPS submissions to assigned active trips.
- Authorize Socket.IO room subscriptions.
- Avoid exposing sensitive user information.
- Protect refresh-cookie endpoints against CSRF.
- Store secrets in environment variables.

## 15. Testing Requirements

The project must include:

- Authentication unit tests.
- Authorization tests.
- Trip lifecycle tests.
- GPS validation tests.
- API integration tests.
- Socket.IO authorization tests.
- Frontend functionality tests.
- End-to-end demo testing.

## 16. MVP Scope

Included:

- Admin, Driver and Passenger interfaces.
- User authentication.
- Bus and route management.
- Trip assignment.
- Driver GPS tracking.
- Real-time passenger tracking.
- Map integration.

Excluded from the MVP:

- Ticket booking.
- QR ticketing.
- Fare and payment processing.
- Dedicated GPS hardware.
- Guaranteed background tracking.
- AI traffic prediction.
- External transport integrations.
- Native mobile applications.

## 17. Pending Team Decisions

The following decisions must be confirmed before final implementation:

1. Passenger sign-in policy.
2. Target fleet and customer.
3. Trip creation and scheduling policy.
4. Driver identity relationship.
5. Location history retention period.
6. ETA calculation method.
7. Deployment provider.
8. Public tracking access rules.

## 18. Development Phases

### Phase 1 – Project Setup
- Repository setup.
- Frontend and backend foundation.
- Environment configuration.

### Phase 2 – Authentication
- User registration and login.
- Password hashing.
- JWT authentication.
- Role-based authorization.
- Refresh and logout.

### Phase 3 – Database and Management
- Mongoose models.
- Bus management.
- Driver management.
- Routes and stops.
- Trip creation and assignment.

### Phase 4 – GPS Tracking
- Driver GPS integration.
- Location validation.
- Location persistence.
- Socket.IO broadcasting.

### Phase 5 – Frontend Integration
- Admin dashboard.
- Driver dashboard.
- Passenger tracking map.

### Phase 6 – Testing and Deployment
- Unit and integration testing.
- End-to-end testing.
- Security review.
- Deployment.

---

**Document Status:** Architecture baseline for team review. Pending decisions must be approved before the related features are finalized.
