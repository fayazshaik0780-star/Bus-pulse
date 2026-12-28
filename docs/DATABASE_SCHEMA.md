
# Bus Pulse – Database Schema

**Version:** 1.0  
**Database:** MongoDB  
**ODM:** Mongoose  
**Status:** Planning

## 1. Database Overview

Bus Pulse uses MongoDB to store application data.

The database contains the following proposed collections:

1. users
2. driverProfiles
3. buses
4. routes
5. stops
6. trips
7. locations
8. refreshSessions
9. auditLogs

Each document uses MongoDB's ObjectId as its primary identifier.

## 2. Users Collection

Collection: `users`

Stores account and authentication information.

| Field | Type | Description |
|---|---|---|
| _id | ObjectId | Unique user ID |
| name | String | User's full name |
| email | String | User email |
| passwordHash | String | Hashed password |
| role | String | ADMIN, DRIVER or PASSENGER |
| phone | String | Contact number |
| isActive | Boolean | Account status |
| createdAt | Date | Account creation time |
| updatedAt | Date | Last update time |

### Validation
- Email must be unique where present.
- Password must be stored as a hash.
- Role must be one of the approved roles.
- Inactive users cannot access protected features.

## 3. DriverProfiles Collection

Collection: `driverProfiles`

Stores driver-specific information.

| Field | Type | Description |
|---|---|---|
| _id | ObjectId | Driver profile ID |
| userId | ObjectId | Reference to User |
| licenseNumber | String | Driving licence number |
| assignedStatus | String | Driver availability |
| createdAt | Date | Creation time |
| updatedAt | Date | Last update time |

### Relationship
A DriverProfile belongs to a User.

The team must confirm whether trips reference `User` directly or reference `DriverProfile`.

## 4. Buses Collection

Collection: `buses`

Stores bus information.

| Field | Type | Description |
|---|---|---|
| _id | ObjectId | Bus ID |
| busNumber | String | Unique bus registration or fleet number |
| busName | String | Bus display name |
| capacity | Number | Maximum passenger capacity |
| status | String | Bus operational status |
| createdAt | Date | Creation time |
| updatedAt | Date | Last update time |

### Validation
- Bus number must be unique.
- Capacity must be a positive number.
- Status must use approved values.

## 5. Routes Collection

Collection: `routes`

Stores route information.

| Field | Type | Description |
|---|---|---|
| _id | ObjectId | Route ID |
| routeName | String | Route name |
| source | String | Starting location |
| destination | String | Ending location |
| stopIds | Array of ObjectId | References to Stops |
| isActive | Boolean | Route availability |
| createdAt | Date | Creation time |
| updatedAt | Date | Last update time |

## 6. Stops Collection

Collection: `stops`

Stores bus stop information.

| Field | Type | Description |
|---|---|---|
| _id | ObjectId | Stop ID |
| stopName | String | Stop name |
| latitude | Number | Geographic latitude |
| longitude | Number | Geographic longitude |
| createdAt | Date | Creation time |
| updatedAt | Date | Last update time |

### Validation
- Latitude must be between -90 and 90.
- Longitude must be between -180 and 180.

## 7. Trips Collection

Collection: `trips`

Stores scheduled and active bus trips.

| Field | Type | Description |
|---|---|---|
| _id | ObjectId | Trip ID |
| busId | ObjectId | Reference to Bus |
| driverId | ObjectId | Reference to assigned driver |
| routeId | ObjectId | Reference to Route |
| status | String | Trip lifecycle status |
| scheduledStartTime | Date | Planned start |
| actualStartTime | Date | Actual start |
| actualEndTime | Date | Actual end |
| createdAt | Date | Creation time |
| updatedAt | Date | Last update time |

### Trip Status Values

- DRAFT
- SCHEDULED
- ACTIVE
- COMPLETED
- CANCELLED

### Validation
- A trip must reference an existing bus.
- A trip must reference an existing driver.
- A trip must reference an existing route.
- Only an authorized assigned driver can start or end a trip.
- GPS updates are accepted only for ACTIVE trips.

## 8. Locations Collection

Collection: `locations`

Stores accepted GPS location records.

| Field | Type | Description |
|---|---|---|
| _id | ObjectId | Location ID |
| tripId | ObjectId | Reference to Trip |
| latitude | Number | Bus latitude |
| longitude | Number | Bus longitude |
| accuracy | Number | GPS accuracy in meters |
| recordedAt | Date | Device location timestamp |
| receivedAt | Date | Backend received timestamp |
| clientSequence | Number | Driver client sequence number |
| serverSequence | Number | Server-generated ordering number |

### Validation
- Latitude must be between -90 and 90.
- Longitude must be between -180 and 180.
- Location must belong to an ACTIVE trip.
- Driver must be assigned to the trip.
- Sequence and timestamp rules must reject stale or duplicate updates.

Accepted location data must be stored before it is broadcast through Socket.IO.

## 9. RefreshSessions Collection

Collection: `refreshSessions`

Stores refresh-token session information.

| Field | Type | Description |
|---|---|---|
| _id | ObjectId | Session ID |
| userId | ObjectId | Reference to User |
| tokenHash | String | Hashed refresh token |
| expiresAt | Date | Session expiration |
| revokedAt | Date | Revocation time |
| createdAt | Date | Session creation |

### Security
- Store only the hashed refresh token.
- Rotate refresh tokens when refreshed.
- Revoke the session during logout.
- Validate expiration before issuing new access tokens.

## 10. AuditLogs Collection

Collection: `auditLogs`

Stores important application events.

| Field | Type | Description |
|---|---|---|
| _id | ObjectId | Log ID |
| userId | ObjectId | User responsible for action, if available |
| action | String | Action performed |
| resourceType | String | Type of resource |
| resourceId | ObjectId | Related resource ID |
| metadata | Object | Additional safe information |
| createdAt | Date | Event time |

Do not store passwords, raw authentication tokens or other secrets in audit logs.

## 11. Database Relationships

- User → DriverProfile: one-to-zero-or-one.
- Bus → Trips: one-to-many over time.
- Driver → Trips: one-to-many over time.
- Route → Trips: one-to-many.
- Route → Stops: one-to-many.
- Trip → Locations: one-to-many.
- User → RefreshSessions: one-to-many.

## 12. Recommended Indexes

Indexes should be created according to actual query patterns.

Proposed indexes:

- Users: unique email where present.
- DriverProfiles: unique userId.
- Buses: unique busNumber.
- Trips: busId, driverId and routeId.
- Trips: status and scheduledStartTime.
- Locations: tripId and serverSequence.
- RefreshSessions: userId and expiresAt.
- AuditLogs: createdAt and userId.

Unique and compound indexes must be reviewed before implementation.

## 13. Location Retention

Location history retention is a pending team decision.

Do not configure automatic TTL deletion until the team approves the retention period.

## 14. Important Database Rules

1. Use ObjectId references for related documents.
2. Validate required fields before saving.
3. Prevent duplicate bus and user identifiers where applicable.
4. Do not allow unauthorized trip modifications.
5. Store accepted GPS data before broadcasting.
6. Avoid exposing private user data through public tracking APIs.
7. Confirm the driver identity reference before finalizing the Trip model.

---

**Document Status:** Proposed MongoDB schema for team review. Final fields, constraints and relationships require approval before implementation.
