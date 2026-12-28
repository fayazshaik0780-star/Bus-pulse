
# Bus Pulse – Test Plan

**Version:** 1.0  
**Date:** 28 December 2026  
**Status:** Planning

## 1. Introduction

This document defines the testing strategy for the Bus Pulse Smart Bus Tracking System.

The purpose is to verify that authentication, user permissions, bus management, trip management, GPS tracking and real-time communication work correctly.

## 2. Testing Objectives

- Verify user registration and login.
- Verify JWT authentication.
- Verify role-based authorization.
- Verify MongoDB operations.
- Verify bus, driver and route management.
- Verify trip lifecycle operations.
- Verify GPS location validation.
- Verify real-time Socket.IO communication.
- Verify passenger tracking functionality.
- Identify and fix application errors.

## 3. Testing Types

### 3.1 Unit Testing

Tests individual functions and modules.

Examples:
- Password hashing.
- Password comparison.
- JWT verification.
- Request validation.
- GPS coordinate validation.
- Trip status validation.

### 3.2 Integration Testing

Tests communication between application components.

Examples:
- Express API and MongoDB.
- Authentication middleware and protected routes.
- Trip APIs and database models.
- GPS API and location storage.
- GPS API and Socket.IO broadcasting.

### 3.3 API Testing

Tests backend endpoints using Postman or automated test tools.

Verify:
- HTTP methods.
- Request payloads.
- Response data.
- Status codes.
- Validation errors.
- Authentication requirements.
- Authorization restrictions.

### 3.4 Frontend Testing

Verify:
- Login and registration screens.
- Admin dashboard.
- Driver dashboard.
- Passenger tracking page.
- Navigation.
- Form validation.
- Map display.
- Real-time location updates.

### 3.5 End-to-End Testing

Test the complete application workflow from Admin setup to Passenger tracking.

## 4. Authentication Test Cases

| ID | Test Case | Expected Result |
|---|---|---|
| AUTH-01 | Register with valid details | Account created |
| AUTH-02 | Register with existing email | Duplicate rejected |
| AUTH-03 | Login with correct password | Login successful |
| AUTH-04 | Login with incorrect password | Login rejected |
| AUTH-05 | Access protected API without token | 401 Unauthorized |
| AUTH-06 | Access API with invalid token | Request rejected |
| AUTH-07 | Access API with expired token | Request rejected |
| AUTH-08 | Refresh using valid session | New access token issued |
| AUTH-09 | Logout | Refresh session revoked |
| AUTH-10 | Use revoked refresh token | Refresh rejected |

## 5. Authorization Test Cases

| ID | Test Case | Expected Result |
|---|---|---|
| AUTHZ-01 | Admin accesses management API | Allowed |
| AUTHZ-02 | Driver accesses Admin-only API | Forbidden |
| AUTHZ-03 | Passenger accesses Admin-only API | Forbidden |
| AUTHZ-04 | Driver views assigned trip | Allowed |
| AUTHZ-05 | Driver views another driver's private trip | Forbidden |
| AUTHZ-06 | Unauthenticated user accesses protected API | Rejected |

## 6. Database Test Cases

| ID | Test Case | Expected Result |
|---|---|---|
| DB-01 | Save a valid user | User stored |
| DB-02 | Save duplicate unique email | Rejected |
| DB-03 | Save valid bus | Bus stored |
| DB-04 | Save invalid bus capacity | Validation error |
| DB-05 | Save valid route | Route stored |
| DB-06 | Save trip with valid references | Trip stored |
| DB-07 | Save trip with invalid reference | Rejected |
| DB-08 | Save valid GPS location | Location stored |

## 7. Trip Lifecycle Test Cases

| ID | Test Case | Expected Result |
|---|---|---|
| TRIP-01 | Create a trip | Trip created |
| TRIP-02 | Schedule a valid trip | Status becomes SCHEDULED |
| TRIP-03 | Start an assigned scheduled trip | Status becomes ACTIVE |
| TRIP-04 | Start trip as unauthorized driver | Rejected |
| TRIP-05 | End an active trip | Status becomes COMPLETED |
| TRIP-06 | Send GPS after trip completion | Rejected |
| TRIP-07 | Cancel a scheduled trip | Status becomes CANCELLED |
| TRIP-08 | Cancel an active trip | Rejected in MVP |

## 8. GPS Tracking Test Cases

| ID | Test Case | Expected Result |
|---|---|---|
| GPS-01 | Submit valid GPS coordinates | Accepted |
| GPS-02 | Submit invalid latitude | Rejected |
| GPS-03 | Submit invalid longitude | Rejected |
| GPS-04 | Submit GPS without authentication | Rejected |
| GPS-05 | Submit GPS for another driver's trip | Rejected |
| GPS-06 | Submit GPS for inactive trip | Rejected |
| GPS-07 | Submit duplicate sequence | Rejected |
| GPS-08 | Submit stale location update | Rejected according to validation rules |
| GPS-09 | Submit valid GPS update | Saved before broadcast |
| GPS-10 | End trip and submit another location | Rejected |

## 9. Socket.IO Test Cases

| ID | Test Case | Expected Result |
|---|---|---|
| SOCKET-01 | Authorized passenger joins trip room | Allowed |
| SOCKET-02 | Unauthorized user joins trip room | Rejected |
| SOCKET-03 | Driver submits accepted GPS location | Update broadcast |
| SOCKET-04 | Passenger receives location event | Event received |
| SOCKET-05 | User leaves trip room | Subscription ended |
| SOCKET-06 | Trip receives multiple updates | Correct ordering maintained |

## 10. Frontend Test Cases

| ID | Test Case | Expected Result |
|---|---|---|
| UI-01 | Open login page | Page displayed |
| UI-02 | Submit invalid login form | Validation displayed |
| UI-03 | Login as Admin | Admin dashboard displayed |
| UI-04 | Login as Driver | Driver dashboard displayed |
| UI-05 | Open assigned trip | Trip details displayed |
| UI-06 | Grant browser GPS permission | Location can be obtained |
| UI-07 | Deny browser GPS permission | Clear error displayed |
| UI-08 | Open passenger tracking page | Map displayed |
| UI-09 | Receive new location | Bus marker updated |
| UI-10 | Open page on smaller screen | Layout remains usable |

## 11. End-to-End Demo Test

The following sequence verifies the complete MVP workflow:

1. Admin logs in.
2. Admin creates a bus.
3. Admin registers or manages a driver.
4. Admin creates a route and stops.
5. Admin creates and assigns a trip.
6. Driver logs in.
7. Driver views the assigned trip.
8. Driver starts the trip.
9. Driver grants browser GPS permission.
10. Driver application sends GPS updates.
11. Backend validates and stores the locations.
12. Backend broadcasts location events.
13. Passenger opens the tracking page.
14. Passenger sees the bus on the map.
15. Driver ends the trip.
16. Further GPS submissions are rejected.

## 12. Security Testing

Verify that:

- Passwords are never stored in plain text.
- Access tokens are validated.
- Refresh tokens are stored as hashes.
- Logout revokes refresh sessions.
- Admin-only APIs reject other roles.
- Drivers cannot modify another driver's trips.
- Unauthorized Socket.IO subscriptions are rejected.
- Public APIs expose no private driver information.
- Secrets are not committed to GitHub.
- Invalid request data is rejected.

## 13. Test Tools

| Tool | Purpose |
|---|---|
| Postman | Manual API testing |
| Jest or Vitest | Automated unit testing |
| Supertest | Express API integration testing |
| MongoDB | Database testing |
| Browser Developer Tools | Frontend and GPS testing |
| Socket.IO Client | Real-time event testing |
| GitHub | Version control and collaboration |

Final testing libraries will be selected when project dependencies are configured.

## 14. Bug Reporting

Every identified issue should include:

- Bug ID.
- Issue description.
- Steps to reproduce.
- Expected result.
- Actual result.
- Severity.
- Assigned team member.
- Current status.

## 15. Acceptance Criteria

The project is ready for the MVP demonstration when:

1. Authentication works correctly.
2. Role-based permissions are enforced.
3. Admin can manage required records.
4. Drivers can access assigned trips.
5. Trip lifecycle transitions work correctly.
6. Valid GPS data is stored in MongoDB.
7. Invalid GPS submissions are rejected.
8. Authorized passengers receive real-time updates.
9. Bus markers update correctly on the map.
10. The complete demo workflow succeeds.

---

**Document Status:** Initial testing plan for team review.
