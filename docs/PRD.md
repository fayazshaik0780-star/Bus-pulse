
# Bus Pulse – Product Requirements Document (PRD)

**Version:** 1.0  
**Date:** 28 December 2026  
**Status:** Planning

## 1. Introduction

Bus Pulse is a Smart Bus Tracking System that allows passengers to view the live location of buses on a map.

The system helps passengers understand where a bus is during an active trip. It also allows administrators to manage buses, drivers, routes and trips.

Drivers can start assigned trips and share their GPS location through the application.

## 2. Problem Statement

Passengers may not know the current location of their bus or how far away it is.

Traditional bus tracking methods may not provide accessible real-time location information.

Bus Pulse aims to solve this problem through GPS tracking and real-time communication.

## 3. Project Objectives

- Provide real-time bus location updates.
- Allow passengers to track eligible buses.
- Allow drivers to share GPS locations during active trips.
- Allow administrators to manage buses, drivers and routes.
- Provide secure authentication and role-based access.
- Display bus locations on an interactive map.

## 4. Target Users

### Admin
Manages the overall bus tracking system.

### Driver
Uses the application to view assigned trips and share GPS locations.

### Passenger
Uses the application to find and track eligible buses.

## 5. Functional Requirements

### 5.1 Authentication

- Users must be able to log in.
- New users can register according to the approved registration policy.
- Passwords must be securely hashed.
- The system must support JWT authentication.
- Users must be able to log out.
- Protected APIs must verify user identity and permissions.

### 5.2 Admin Management

Admin must be able to:

- Create and update bus records.
- Manage driver records.
- Create and update routes.
- Manage route stops.
- Create and assign trips.
- View trip information.

### 5.3 Driver Features

Drivers must be able to:

- Log in.
- View assigned trips.
- View trip details.
- Start an assigned trip.
- Allow browser GPS permission.
- Send GPS location during an active trip.
- End an active trip.

Drivers must not be able to update trips assigned to other drivers.

### 5.4 Passenger Features

Passengers must be able to:

- View eligible buses and trips.
- Select a bus or trip.
- View its latest available location.
- Receive real-time location updates.
- View the bus marker on a map.

Passenger authentication requirements are pending team approval.

### 5.5 GPS Tracking

- The browser obtains GPS coordinates with user permission.
- GPS data is sent to the backend.
- The backend validates incoming coordinates.
- The backend verifies driver assignment and active trip status.
- Accepted location data is saved in MongoDB.
- Accepted updates are broadcast through Socket.IO.
- The passenger map displays the latest accepted location.

GPS updates depend on browser availability and permission.

## 6. Non-Functional Requirements

### Security
- Password hashing.
- JWT authentication.
- Role-based access control.
- Protected APIs.
- Secure refresh-token handling.
- Input validation.

### Performance
- Process GPS updates efficiently.
- Provide real-time location delivery.
- Avoid unnecessary database queries.

### Reliability
- Reject invalid GPS updates.
- Prevent unauthorized trip access.
- Persist accepted locations before broadcasting.

### Usability
- Simple login screens.
- Clear dashboards for each role.
- Easy-to-use bus tracking map.
- Responsive frontend.

## 7. Technology Requirements

| Component | Technology |
|---|---|
| Frontend | React.js |
| Routing | React Router |
| Styling | Tailwind CSS |
| Backend | Node.js and Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JWT and bcrypt |
| Real-time | Socket.IO |
| Maps | Leaflet |
| Map Data | OpenStreetMap |

## 8. Main Application Workflow

1. Admin logs in.
2. Admin creates buses, drivers and routes.
3. Admin creates and assigns trips.
4. Driver logs in.
5. Driver views an assigned trip.
6. Driver starts the trip.
7. Driver shares GPS coordinates.
8. Backend validates and stores location data.
9. Backend broadcasts accepted updates.
10. Passenger views the bus moving on the map.
11. Driver ends the trip.

## 9. MVP Scope

The first release includes:

- Authentication.
- Admin management.
- Driver trip management.
- Bus and route management.
- GPS location tracking.
- Real-time updates.
- Passenger bus tracking map.

## 10. Out of Scope

The first release will not include:

- Online ticket booking.
- QR ticket generation.
- Fare calculation.
- Online payments.
- Dedicated GPS tracking devices.
- Guaranteed background GPS tracking.
- AI traffic prediction.
- Native Android or iOS applications.

## 11. Acceptance Criteria

The MVP will be considered ready for demonstration when:

- Admin can log in and manage required records.
- Admin can assign a driver and bus to a trip.
- Driver can log in and view assigned trips.
- Driver can start and end an assigned trip.
- Unauthorized drivers cannot send GPS updates for another driver's trip.
- Valid GPS locations are saved in MongoDB.
- Passenger can view the selected eligible trip.
- Passenger receives authorized real-time location updates.
- The bus marker updates on the map.
- Protected APIs reject unauthorized requests.

## 12. Pending Decisions

The following items require team agreement:

1. Passenger login or anonymous tracking.
2. Target fleet and customer.
3. Trip creation and scheduling policy.
4. Driver identity model.
5. Location data retention.
6. ETA calculation method.
7. Deployment provider.
8. Public tracking permissions.

---

**Document Status:** Initial product requirements for team review.
