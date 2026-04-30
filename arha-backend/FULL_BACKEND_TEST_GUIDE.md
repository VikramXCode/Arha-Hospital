# FULL BACKEND TEST GUIDE

This document is a manual testing guide for the current Arha Hospital backend. It is written so a developer can test the API in Postman without reading the source code.

Base URL examples below use `{{baseUrl}}`, for example `http://localhost:3000`.

## 1. System Overview

The backend is a hospital workflow system that covers phone-based authentication, patient registration, access sharing, appointment lifecycle management, queue tracking, daily reporting, and realtime queue updates.

Tech stack:

- Node.js
- Express 5
- TypeScript
- Prisma ORM
- PostgreSQL
- JWT authentication
- HTTP-only cookies for session storage
- bcrypt for password hashing
- Zod for request validation
- Socket.IO for realtime queue events
- Helmet, CORS, and express-rate-limit for security
- Pino for logging

Authentication method:

- Login issues a JWT.
- The JWT is stored in an HTTP-only cookie named `token`.
- The live auth middleware reads the cookie, not an Authorization bearer header.
- JWT payload contains `userId`, `phone`, and `role`.
- Session lifetime is 30 minutes.

Important implementation note:

- The current mounted app exposes only these route groups: `/auth`, `/patients`, `/appointments`, `/reports`, and `/health`.
- The `src/modules/user`, `src/modules/audit`, and `src/modules/notification` route files exist but are empty, so there are no live HTTP endpoints there.
- The codebase does not currently expose an appointment-create endpoint. For appointment lifecycle tests, seed or insert an appointment row directly in the database first.
- There are schema-only concepts such as `CANCELLED`, `REJECTED`, and `RESCHEDULE_REQUESTED` appointment statuses, plus billing, prescription, and test models, but no mounted HTTP routes currently drive them.

## 2. Role Definitions

The system has five system roles:

- `ADMIN`
- `RECEPTIONIST`
- `NURSE`
- `DOCTOR`
- `PATIENT`

### ADMIN

Allowed endpoints in the current code:

- `GET /reports/daily`
- `GET /appointments/doctor-summary`
- Any authenticated patient/appointment route that does not have a role restriction

Restricted actions:

- Cannot confirm appointments unless also granted a role that allows it.
- Cannot start, hold, resume, complete, or set priority through routes that are role-locked to other staff roles.
- Cannot create authenticated accounts through the public auth flow; signup creates only `PATIENT` users.

### RECEPTIONIST

Allowed endpoints in the current code:

- `GET /reports/daily`
- `GET /appointments/doctor-summary`
- `POST /appointments/:id/confirm`
- `PATCH /appointments/:id/priority`

Also has access to the authenticated patient routes that are not role-locked:

- `POST /patients`
- `GET /patients/my`
- `POST /patients/:patientId/share`
- `GET /appointments/queue`
- `GET /appointments/:id/status`

Restricted actions:

- Cannot start consultations.
- Cannot hold consultations.
- Cannot complete consultations.
- Cannot resume consultations.
- Cannot mark report-ready.

### NURSE

Allowed endpoints in the current code:

- `GET /appointments/doctor-summary`
- `PATCH /appointments/:id/arrive`
- `PATCH /appointments/:id/start`
- `PATCH /appointments/:id/resume`
- `PATCH /appointments/:id/priority`

Also has access to the authenticated patient routes that are not role-locked:

- `POST /patients`
- `GET /patients/my`
- `POST /patients/:patientId/share`
- `GET /appointments/queue`
- `GET /appointments/:id/status`

Restricted actions:

- Cannot confirm appointments.
- Cannot hold consultations.
- Cannot complete consultations.
- Cannot mark report-ready.

### DOCTOR

Allowed endpoints in the current code:

- `GET /appointments/doctor-summary`
- `PATCH /appointments/:id/arrive`
- `PATCH /appointments/:id/hold`
- `PATCH /appointments/:id/report-ready`
- `PATCH /appointments/:id/resume`
- `PATCH /appointments/:id/complete`

Also has access to the authenticated patient routes that are not role-locked:

- `POST /patients`
- `GET /patients/my`
- `POST /patients/:patientId/share`
- `GET /appointments/queue`
- `GET /appointments/:id/status`

Restricted actions:

- Cannot confirm appointments.
- Cannot set priority overrides.

### PATIENT

Allowed endpoints in the current code:

- `POST /patients`
- `GET /patients/my`
- `POST /patients/:patientId/share`
- `GET /appointments/queue` is technically accessible to any authenticated user because there is no role middleware on the route, but it is operationally a staff view.
- `GET /appointments/:id/status` for appointments that belong to a patient they own through `UserPatient`

Restricted actions:

- Cannot access `GET /reports/daily`.
- Cannot confirm appointments.
- Cannot mark arrival, start, hold, resume, complete, report-ready, or priority override through the role-locked appointment routes.
- Cannot view another patient's appointment status through `GET /appointments/:id/status`.

Testing note:

- Signup always creates a `PATIENT` user.
- `ADMIN`, `RECEPTIONIST`, `NURSE`, and `DOCTOR` accounts must be seeded or inserted in the database before manual testing.

## 3. Quick Start

Use this simple order for a first pass through the backend:

1. Login as `PATIENT`.
2. Create a patient record.
3. Seed or insert a `REQUESTED` appointment row because the mounted API has no appointment-create route.
4. Login as `RECEPTIONIST`.
5. Confirm the appointment.
6. Login as `NURSE`.
7. Mark the appointment arrived.
8. Start consultation.
9. Login as `DOCTOR`.
10. Hold, resume if needed, and complete the consultation.
11. Call `GET /appointments/queue` and verify the queue order.

## 4. Authentication Flow

### 3.1 check-phone

- Endpoint: `POST /auth/check-phone`
- Body:

```json
{
  "phone": "9876543210"
}
```

- Expected response when user does not exist:

```json
{
  "success": true,
  "data": {
    "exists": false
  }
}
```

- Expected response when user exists:

```json
{
  "success": true,
  "data": {
    "exists": true,
    "hasPassword": true,
    "name": "Rahul"
  }
}
```

- Notes:
  - Phone must be exactly 10 digits.
  - This endpoint is useful to decide whether the user should go to signup or login.
  - If the phone format is invalid, the API returns `400 Invalid phone number`.

### 3.2 send-otp

- Endpoint: `POST /auth/send-otp`
- Body:

```json
{
  "phone": "9876543210"
}
```

- Expected response:

```json
{
  "success": true,
  "message": "OTP sent successfully"
}
```

- Notes:
  - The OTP is 6 digits.
  - The OTP expires in 5 minutes.
  - Only one OTP record is kept per phone at a time; older records are deleted before a new one is saved.
  - In development, the generated OTP is logged on the server.
  - This endpoint is rate limited to 5 requests per phone in 10 minutes.
  - If the phone is missing, the API returns `400 Phone is required`.
  - If the phone format is invalid, the service returns `400 Invalid phone number`.
  - If the rate limit is hit, the API returns `429 Too many OTP requests. Please try again later.`

### 3.3 verify-otp

- Endpoint: `POST /auth/verify-otp`
- Body:

```json
{
  "phone": "9876543210",
  "otp": "123456"
}
```

- Expected response:

```json
{
  "success": true,
  "message": "OTP verified successfully"
}
```

- Notes:
  - The latest OTP for the phone is checked.
  - The OTP must not be expired.
  - Failed attempts are counted; after 5 attempts the service returns `Too many attempts`.
  - A wrong OTP increments the attempt counter and returns `Invalid OTP`.
  - On success, the OTP record is marked `isVerified = true` and is not deleted yet.

### 3.4 signup

- Endpoint: `POST /auth/signup`
- Body:

```json
{
  "phone": "9876543210",
  "name": "Rahul",
  "password": "Strong@123"
}
```

- Expected response:

```json
{
  "success": true,
  "message": "Signup successful"
}
```

- Notes:
  - Password must be at least 8 characters and include uppercase, lowercase, number, and special character.
  - Signup only succeeds if the latest OTP for the phone is verified and still valid.
  - Signup always creates a `PATIENT` role user.
  - After successful signup, OTP records for the phone are deleted.
  - If the user already exists, the API returns `400 User already exists`.
  - If OTP is missing, unverified, or expired, the API returns `400 OTP not verified or expired`.

### 3.5 login

- Endpoint: `POST /auth/login`
- Body:

```json
{
  "phone": "9876543210",
  "password": "Strong@123"
}
```

- Expected response:

```json
{
  "success": true,
  "user": {
    "id": "uuid-value",
    "name": "Rahul",
    "phone": "9876543210",
    "role": "PATIENT"
  }
}
```

- Expected cookie behavior:
  - Response sets `Set-Cookie: token=...; HttpOnly; SameSite=Strict; Max-Age=1800000`

- Notes:
  - The response body does not include the JWT token.
  - If the user does not exist, the API returns `400 User not found`.
  - If the password is missing, the API returns `400 Password is required`.
  - If the user has no password yet, the API returns `400 Please complete signup first`.
  - If the password is wrong, the API returns `400 Invalid credentials`.

## 5. Cookie / Token Handling

The backend stores the JWT in an HTTP-only cookie named `token`.

How to use it in Postman:

1. Call `POST /auth/login`.
2. Let Postman store the `Set-Cookie` header automatically, or open the Cookies manager and verify that the `token` cookie exists for your base URL.
3. Reuse the same Postman cookie jar for protected routes.

Important:

- The mounted auth middleware reads `req.cookies.token`.
- The live routes do not rely on an `Authorization: Bearer ...` header.
- If the cookie is missing, protected routes return `401 Token missing`.
- If the token is invalid or expired, protected routes return `401 Invalid token` or `401 Token expired`.

Common Postman mistake:

- Manually adding a bearer token in the Authorization tab does not help on the current mounted routes.
- If testing in a browser client, the cookie is `SameSite=Strict`, so cross-site calls can fail unless the front end and API are aligned correctly.

## 6. Complete API List

### Auth Module

### Endpoint: POST /auth/check-phone

- Role required: none
- Request body: `{ "phone": "9876543210" }`
- Query params: none
- Example request:

```http
POST {{baseUrl}}/auth/check-phone
Content-Type: application/json

{
  "phone": "9876543210"
}
```

- Example response:

```json
{
  "success": true,
  "data": {
    "exists": true,
    "hasPassword": true,
    "name": "Rahul"
  }
}
```

- Errors:
  - `400 Invalid phone number`
  - `400 Validation failed`

### Endpoint: POST /auth/send-otp

- Role required: none
- Request body: `{ "phone": "9876543210" }`
- Query params: none
- Example request:

```http
POST {{baseUrl}}/auth/send-otp
Content-Type: application/json

{
  "phone": "9876543210"
}
```

- Example response:

```json
{
  "success": true,
  "message": "OTP sent successfully"
}
```

- Errors:
  - `400 Phone is required`
  - `400 Invalid phone number`
  - `429 Too many OTP requests. Please try again later.`

### Endpoint: POST /auth/verify-otp

- Role required: none
- Request body: `{ "phone": "9876543210", "otp": "123456" }`
- Query params: none
- Example request:

```http
POST {{baseUrl}}/auth/verify-otp
Content-Type: application/json

{
  "phone": "9876543210",
  "otp": "123456"
}
```

- Example response:

```json
{
  "success": true,
  "message": "OTP verified successfully"
}
```

- Errors:
  - `400 Phone and OTP are required`
  - `400 OTP not found`
  - `400 OTP expired`
  - `400 Too many attempts`
  - `400 Invalid OTP`

### Endpoint: POST /auth/signup

- Role required: none
- Request body:

```json
{
  "phone": "9876543210",
  "name": "Rahul",
  "password": "Strong@123"
}
```

- Query params: none
- Example request:

```http
POST {{baseUrl}}/auth/signup
Content-Type: application/json

{
  "phone": "9876543210",
  "name": "Rahul",
  "password": "Strong@123"
}
```

- Example response:

```json
{
  "success": true,
  "message": "Signup successful"
}
```

- Errors:
  - `400 Invalid phone number`
  - `400 Name is required`
  - `400 Password is required`
  - `400 Password must be at least 8 characters and include uppercase, lowercase, number, and special character`
  - `400 OTP not verified or expired`
  - `400 User already exists`

### Endpoint: POST /auth/login

- Role required: none
- Request body:

```json
{
  "phone": "9876543210",
  "password": "Strong@123"
}
```

- Query params: none
- Example request:

```http
POST {{baseUrl}}/auth/login
Content-Type: application/json

{
  "phone": "9876543210",
  "password": "Strong@123"
}
```

- Example response:

```json
{
  "success": true,
  "user": {
    "id": "user-uuid",
    "name": "Rahul",
    "phone": "9876543210",
    "role": "PATIENT"
  }
}
```

- Errors:
  - `400 Invalid phone number`
  - `400 Password is required`
  - `400 User not found`
  - `400 Please complete signup first`
  - `400 Invalid credentials`

### Patients Module

### Endpoint: POST /patients

- Role required: authenticated user only; no role middleware
- Request body:

```json
{
  "name": "Asha Kumari",
  "dob": "1990-05-12",
  "gender": "Female",
  "relation": "SELF"
}
```

- Query params: none
- Example request:

```http
POST {{baseUrl}}/patients
Cookie: token={{authCookie}}
Content-Type: application/json

{
  "name": "Asha Kumari",
  "dob": "1990-05-12",
  "gender": "Female",
  "relation": "SELF"
}
```

- Example response:

```json
{
  "success": true,
  "data": {
    "patientId": "patient-uuid",
    "patientCode": "ARHA-1710000000000",
    "name": "Asha Kumari",
    "relation": "SELF"
  }
}
```

- Errors:
  - `401 Unauthorized`
  - `400 Name is required`
  - `400 Invalid date of birth`
  - `400 Relation is required`
  - `400 Invalid relation`
  - `400 SELF relation is not allowed`

Important testing behavior:

- The first patient for a user is automatically created with relation `SELF` even if `relation` is omitted.
- For subsequent patients, `relation` is required and cannot be `SELF`.

### Endpoint: GET /patients/my

- Role required: authenticated user only; no role middleware
- Request body: none
- Query params: none
- Example request:

```http
GET {{baseUrl}}/patients/my
Cookie: token={{authCookie}}
```

- Example response:

```json
{
  "success": true,
  "data": [
    {
      "patientId": "patient-uuid",
      "patientCode": "ARHA-1710000000000",
      "name": "Asha Kumari",
      "role": "OWNER",
      "relation": "SELF",
      "isOwner": true,
      "isSelf": true
    }
  ]
}
```

- Errors:
  - `401 Unauthorized`
  - `500 Internal server error`

### Endpoint: POST /patients/:patientId/share

- Role required: authenticated user only; no role middleware
- Request body:

```json
{
  "phone": "9998887776"
}
```

- Query params: none
- Example request:

```http
POST {{baseUrl}}/patients/{{patientId}}/share
Cookie: token={{authCookie}}
Content-Type: application/json

{
  "phone": "9998887776"
}
```

- Example response:

```json
{
  "success": true,
  "message": "Access shared successfully"
}
```

- Errors:
  - `401 Unauthorized`
  - `400 Patient ID is required`
  - `400 Phone is required`
  - `400 Only owner can share access`
  - `400 User not found`
  - `400 Cannot share access with yourself`
  - `400 User already has access`

Testing note:

- The sender must be the owner of that patient link.
- The target phone must already belong to a user.

### Appointments Module

### Endpoint: GET /appointments/queue

- Role required: authenticated user only; no role middleware
- Request body: none
- Query params:
  - `doctorId` required
  - `date` required in `YYYY-MM-DD` or any parseable date string
- Example request:

```http
GET {{baseUrl}}/appointments/queue?doctorId={{doctorId}}&date=2026-05-01
Cookie: token={{authCookie}}
```

- Example response:

```json
{
  "success": true,
  "data": [
    {
      "appointmentId": "apt-uuid",
      "patientId": "patient-uuid",
      "bookedByPhone": "9876543210",
      "startTime": "2026-05-01T10:00:00.000Z",
      "arrivalTime": "2026-05-01T10:08:00.000Z",
      "isLate": false,
      "isReturnPatient": false,
      "priority": "ON_TIME",
      "priorityOverride": null,
      "isDelayed": false,
      "delayMinutes": 8,
      "estimatedWaitTime": 0,
      "queuePosition": 1
    }
  ]
}
```

- Errors:
  - `401 Token missing`
  - `400 Doctor ID and date are required`
  - `400 Invalid date`

Important side effects:

- This endpoint automatically marks confirmed patients as no-show if they are more than 30 minutes late and have not arrived.
- Only appointments with status `ARRIVED` are returned in the queue.
- `ON_HOLD` appointments are excluded.

### Endpoint: GET /appointments/doctor-summary

- Role required: `ADMIN`, `DOCTOR`, `NURSE`, `RECEPTIONIST`
- Request body: none
- Query params:
  - `doctorId` required
- Example request:

```http
GET {{baseUrl}}/appointments/doctor-summary?doctorId={{doctorId}}
Cookie: token={{authCookie}}
```

- Example response:

```json
{
  "success": true,
  "data": {
    "totalPatients": 12,
    "waiting": 4,
    "inProgress": 1,
    "completed": 6,
    "delayed": 2
  }
}
```

- Errors:
  - `401 Unauthorized`
  - `403 Forbidden`
  - `400 Doctor ID is required`
  - `400 Unable to fetch doctor summary`

### Endpoint: GET /appointments/:id/status

- Role required: authenticated user only; no role middleware
- Request body: none
- Query params: none
- Example request:

```http
GET {{baseUrl}}/appointments/{{appointmentId}}/status
Cookie: token={{authCookie}}
```

- Example response:

```json
{
  "success": true,
  "data": {
    "status": "ARRIVED",
    "queuePosition": 1,
    "estimatedWaitTime": 0,
    "isDelayed": false
  }
}
```

- Errors:
  - `401 Unauthorized`
  - `403 Forbidden` for a patient who does not own the appointment
  - `400 Appointment not found`

Behavior notes:

- If the viewer role is `PATIENT`, the API checks that the patient is linked to the appointment before returning status.
- If the appointment does not have a doctor or start time yet, the API returns `queuePosition: null`, `estimatedWaitTime: 0`, and `isDelayed: false`.

### Endpoint: POST /appointments/:id/confirm

- Role required: `RECEPTIONIST`
- Request body:

```json
{
  "doctorId": "doctor-uuid",
  "startTime": "2026-05-01T10:00:00.000Z"
}
```

- Query params: none
- Example request:

```http
POST {{baseUrl}}/appointments/{{appointmentId}}/confirm
Cookie: token={{receptionistAuthCookie}}
Content-Type: application/json

{
  "doctorId": "doctor-uuid",
  "startTime": "2026-05-01T10:00:00.000Z"
}
```

- Example response:

```json
{
  "success": true,
  "data": {
    "id": "apt-uuid",
    "doctorId": "doctor-uuid",
    "startTime": "2026-05-01T10:00:00.000Z",
    "status": "CONFIRMED"
  }
}
```

- Errors:
  - `401 Unauthorized`
  - `403 Forbidden`
  - `400 Appointment not found`
  - `400 Doctor ID and start time are required`
  - `400 Invalid start time`
  - `400 Invalid status transition`
  - `400 Doctor already has an appointment in this time slot`
  - `400 Doctor is over capacity for this hour`
  - `400 Queue limit reached for this doctor`

Side effects:

- Emits `queue:update` for the assigned doctor room.
- Sends a confirmation notification to the booked phone when present.

### Endpoint: PATCH /appointments/:id/arrive

- Role required: authenticated user only; no role middleware
- Request body: none
- Query params: none
- Example request:

```http
PATCH {{baseUrl}}/appointments/{{appointmentId}}/arrive
Cookie: token={{nurseAuthCookie}}
```

- Example response:

```json
{
  "success": true,
  "data": {
    "id": "apt-uuid",
    "status": "ARRIVED",
    "isPresent": true,
    "isLate": false
  }
}
```

- Errors:
  - `401 Token missing`
  - `400 Appointment not found`
  - `400 Invalid status transition`

Behavior notes:

- Allowed only when the current status is `CONFIRMED` or `ON_HOLD`.
- If arrival happens more than 15 minutes after `startTime`, `isLate` becomes `true`.
- If the appointment is re-arriving after hold, `isReturnPatient` becomes `true`.

### Endpoint: PATCH /appointments/:id/start

- Role required: `NURSE`
- Request body: none
- Query params: none
- Example request:

```http
PATCH {{baseUrl}}/appointments/{{appointmentId}}/start
Cookie: token={{nurseAuthCookie}}
```

- Example response:

```json
{
  "success": true,
  "data": {
    "id": "apt-uuid",
    "status": "IN_PROGRESS"
  }
}
```

- Errors:
  - `401 Unauthorized`
  - `403 Forbidden`
  - `400 Appointment not found`
  - `400 Invalid status transition`
  - `400 Appointment already started`

Side effects:

- Emits `queue:update` and then `queue:next` for the doctor room.

### Endpoint: PATCH /appointments/:id/hold

- Role required: `DOCTOR`
- Request body: none
- Query params: none
- Example request:

```http
PATCH {{baseUrl}}/appointments/{{appointmentId}}/hold
Cookie: token={{doctorAuthCookie}}
```

- Example response:

```json
{
  "success": true,
  "data": {
    "id": "apt-uuid",
    "status": "ON_HOLD"
  }
}
```

- Errors:
  - `401 Unauthorized`
  - `403 Forbidden`
  - `400 Appointment not found`
  - `400 Invalid status transition`
  - `400 Appointment already on hold`

Side effects:

- Sets `isPresent = false`.
- Emits `queue:update` for the doctor room.

### Endpoint: PATCH /appointments/:id/report-ready

- Role required: `DOCTOR`
- Request body: none
- Query params: none
- Example request:

```http
PATCH {{baseUrl}}/appointments/{{appointmentId}}/report-ready
Cookie: token={{doctorAuthCookie}}
```

- Example response:

```json
{
  "success": true,
  "data": {
    "id": "apt-uuid",
    "isReportReady": true
  }
}
```

- Errors:
  - `401 Unauthorized`
  - `403 Forbidden`
  - `400 Appointment not found`

Behavior notes:

- This route only flips the `isReportReady` flag.
- It does not emit queue events.

### Endpoint: PATCH /appointments/:id/resume

- Role required: `NURSE` or `DOCTOR`
- Request body: none
- Query params: none
- Example request:

```http
PATCH {{baseUrl}}/appointments/{{appointmentId}}/resume
Cookie: token={{doctorAuthCookie}}
```

- Example response:

```json
{
  "success": true,
  "data": {
    "id": "apt-uuid",
    "status": "IN_PROGRESS"
  }
}
```

- Errors:
  - `401 Unauthorized`
  - `403 Forbidden`
  - `400 Appointment not found`
  - `400 Invalid status transition`
  - `400 Appointment already in progress`

Important workflow note:

- Resume only works after the appointment has been put on hold, and then the patient has arrived again from hold so that `isReturnPatient = true`.

### Endpoint: PATCH /appointments/:id/complete

- Role required: `DOCTOR`
- Request body: none
- Query params: none
- Example request:

```http
PATCH {{baseUrl}}/appointments/{{appointmentId}}/complete
Cookie: token={{doctorAuthCookie}}
```

- Example response:

```json
{
  "success": true,
  "data": {
    "id": "apt-uuid",
    "status": "COMPLETED"
  }
}
```

- Errors:
  - `401 Unauthorized`
  - `403 Forbidden`
  - `400 Appointment not found`
  - `400 Invalid status transition`
  - `400 Appointment already completed`

Side effects:

- Emits `queue:update` for the doctor room.

### Endpoint: PATCH /appointments/:id/priority

- Role required: `RECEPTIONIST` or `NURSE`
- Request body:

```json
{
  "priority": 1
}
```

or to reset:

```json
{
  "priority": null
}
```

- Query params: none
- Example request:

```http
PATCH {{baseUrl}}/appointments/{{appointmentId}}/priority
Cookie: token={{receptionistAuthCookie}}
Content-Type: application/json

{
  "priority": 1
}
```

- Example response:

```json
{
  "success": true,
  "data": {
    "id": "apt-uuid",
    "priorityOverride": 1
  }
}
```

- Errors:
  - `401 Unauthorized`
  - `403 Forbidden`
  - `400 Appointment not found`
  - `400 Priority must be an integer or null`
  - `400 Priority must be greater than or equal to 0`
  - `400 Priority is required` if the field is omitted entirely

Side effects:

- Emits `queue:update` for the doctor room.

### Reports Module

### Endpoint: GET /reports/daily

- Role required: `ADMIN` or `RECEPTIONIST`
- Request body: none
- Query params: none
- Example request:

```http
GET {{baseUrl}}/reports/daily
Cookie: token={{adminAuthCookie}}
```

- Example response:

```json
{
  "success": true,
  "data": {
    "totalAppointments": 14,
    "completed": 6,
    "cancelled": 1,
    "noShow": 2,
    "avgWaitTime": 18
  }
}
```

- Errors:
  - `401 Unauthorized`
  - `403 Forbidden`
  - `400 Validation failed`
  - `500 Internal server error`

Behavior notes:

- The report is for the current day only.
- `avgWaitTime` is calculated from appointments that have both `startTime` and `arrivalTime`.

### Health Module

### Endpoint: GET /health

- Role required: none
- Request body: none
- Query params: none
- Example request:

```http
GET {{baseUrl}}/health
```

- Example response when healthy:

```json
{
  "status": "ok",
  "uptime": 1234,
  "database": "connected"
}
```

- Example response when DB is unreachable:

```json
{
  "status": "ok",
  "uptime": 1234,
  "database": "disconnected"
}
```

- HTTP status:
  - `200` when database is connected
  - `503` when database is disconnected

## 7. Appointment Full Flow

This is the real hospital workflow to test manually.

Important prerequisite:

- There is no exposed appointment-create endpoint in the current codebase.
- You must start with an existing `REQUESTED` appointment row.
- You also need a valid patient, doctor, and hospital record in the database.

Recommended tab strategy:

- Use one Postman tab per role session: receptionist, nurse, doctor, and patient.
- Reuse the same tab for steps that belong to the same role.
- Open a new tab when switching roles because logging in again can overwrite the shared `token` cookie.

### Workflow Steps

#### Step 1. Create patient

- Role: any authenticated user; practical test usually uses the patient account
- Tab: same tab as the patient login session
- Required previous step: login as a valid user
- Request:

```http
POST {{baseUrl}}/patients
Cookie: token={{patientAuthCookie}}
Content-Type: application/json

{
  "name": "Asha Kumari",
  "dob": "1990-05-12",
  "gender": "Female"
}
```

- Expected result:
  - Returns `patientId` and `patientCode`
  - First patient is automatically `SELF`

#### Step 2. Create appointment, if you have a create path elsewhere

- Role: not available in the mounted code
- Tab: not applicable
- Required previous step: patient exists
- Current code note:
  - The backend does not expose an appointment-create route in the mounted API.
  - For testing, seed or insert a `REQUESTED` appointment record manually.

Suggested database fields for the seed row:

- `patientId`
- `hospitalId`
- `doctorId = null`
- `date`
- `preferredTime`
- `bookingSource`
- `status = REQUESTED`

#### Step 3. Confirm appointment

- Role: `RECEPTIONIST`
- Tab: receptionist tab
- Required previous step: a `REQUESTED` appointment exists
- Request:

```http
POST {{baseUrl}}/appointments/{{appointmentId}}/confirm
Cookie: token={{receptionistAuthCookie}}
Content-Type: application/json

{
  "doctorId": "doctor-uuid",
  "startTime": "2026-05-01T10:00:00.000Z"
}
```

- Expected result:
  - Status becomes `CONFIRMED`
  - The doctor is assigned
  - Queue update is emitted

#### Step 4. Mark arrived

- Role: any authenticated staff user can call it in code, but use the nurse tab for the workflow
- Tab: nurse tab
- Required previous step: appointment must be `CONFIRMED`
- Request:

```http
PATCH {{baseUrl}}/appointments/{{appointmentId}}/arrive
Cookie: token={{nurseAuthCookie}}
```

- Expected result:
  - Status becomes `ARRIVED`
  - `isPresent = true`
  - `arrivalTime` is set
  - If arrival is more than 15 minutes after start time, `isLate = true`

#### Step 5. Start consultation

- Role: `NURSE`
- Tab: same nurse tab
- Required previous step: appointment must be `ARRIVED`
- Request:

```http
PATCH {{baseUrl}}/appointments/{{appointmentId}}/start
Cookie: token={{nurseAuthCookie}}
```

- Expected result:
  - Status becomes `IN_PROGRESS`
  - Queue emits `queue:update` and `queue:next`

#### Step 6. Hold consultation

- Role: `DOCTOR`
- Tab: doctor tab
- Required previous step: appointment must be `IN_PROGRESS`
- Request:

```http
PATCH {{baseUrl}}/appointments/{{appointmentId}}/hold
Cookie: token={{doctorAuthCookie}}
```

- Expected result:
  - Status becomes `ON_HOLD`
  - `isPresent = false`

#### Step 7. Resume consultation

- Role: `NURSE` or `DOCTOR`
- Tab: same nurse or doctor tab
- Required previous step:
  - Appointment must be `ON_HOLD`
  - Patient must arrive again after hold so the system marks `isReturnPatient = true`
- Extra required request before resume:

```http
PATCH {{baseUrl}}/appointments/{{appointmentId}}/arrive
Cookie: token={{nurseAuthCookie}}
```

- Resume request:

```http
PATCH {{baseUrl}}/appointments/{{appointmentId}}/resume
Cookie: token={{doctorAuthCookie}}
```

- Expected result:
  - Status becomes `IN_PROGRESS` again
  - Queue is refreshed for the doctor

#### Step 8. Complete consultation

- Role: `DOCTOR`
- Tab: same doctor tab
- Required previous step: appointment must be `IN_PROGRESS`
- Request:

```http
PATCH {{baseUrl}}/appointments/{{appointmentId}}/complete
Cookie: token={{doctorAuthCookie}}
```

- Expected result:
  - Status becomes `COMPLETED`
  - Queue is refreshed again

Optional validation step:

- Call `GET /appointments/:id/status` and confirm the final status is `COMPLETED`.

## 8. Queue System

### How to test queue

1. Seed or create a `REQUESTED` appointment.
2. Confirm it with a doctor and a start time.
3. Mark it arrived.
4. Call `GET /appointments/queue?doctorId=...&date=...`.
5. Confirm the response is sorted and includes queue metadata.

### How priority works

Queue sorting order in the current code:

1. `priorityOverride` ascending, if set
2. Automatic priority bucket:
   - `ON_TIME`
   - `RETURN`
   - `LATE`
3. `arrivalTime` ascending within the same bucket

Testing priority override:

- Set one appointment to `priority = 0` and another to `priority = 2` using `PATCH /appointments/:id/priority`.
- Lower numbers come first.
- Set `priority: null` to return the appointment to automatic ordering.

### How delay works

- Queue items compute `delayMinutes` as the number of minutes since `startTime`.
- `isDelayed` becomes `true` when delay is greater than 10 minutes.
- `estimatedWaitTime` is `queuePosition - 1` multiplied by 10 minutes.

Testing delay simulation:

1. Confirm an appointment with a `startTime` that is already in the past.
2. Mark it arrived.
3. Call `GET /appointments/queue`.
4. Verify `delayMinutes` is greater than 10 and `isDelayed` is `true`.

### How no-show works

- When `GET /appointments/queue` runs, any confirmed appointment that:
  - has not arrived,
  - is not already marked `isNoShow`, and
  - has a start time more than 30 minutes in the past
  is automatically marked as no-show.

Testing no-show simulation:

1. Confirm an appointment.
2. Set its `startTime` to more than 30 minutes in the past.
3. Do not call arrive.
4. Call `GET /appointments/queue`.
5. Verify the appointment is excluded from the queue and `isNoShow` becomes `true`.

## 9. Realtime (Socket.IO)

### Connection model

1. The HTTP server also runs Socket.IO.
2. A client connects to Socket.IO.
3. The client emits `queue:join` with a `doctorId`.
4. The server adds the socket to a room named after that doctor ID.
5. Queue updates are emitted only to that doctor room.

### Events

#### queue:update

Fires when:

- appointment confirmation
- arrival
- hold
- resume
- complete
- start, because start also triggers a queue refresh

Payload shape:

```json
{
  "doctorId": "doctor-uuid",
  "queue": []
}
```

#### queue:next

Fires when:

- appointment start is called

Payload shape:

```json
{
  "doctorId": "doctor-uuid",
  "next": null
}
```

or the next queue item object.

#### queue:alert

Fires when:

- the current queue contains at least one delayed patient, with type `DELAY`
- the queue length is greater than 5, with type `LONG_QUEUE`
- the background monitor finds stuck `IN_PROGRESS` or `ON_HOLD` appointments, with types `STUCK_IN_PROGRESS` or `STUCK_ON_HOLD`

Example payload:

```json
{
  "type": "DELAY",
  "message": "Doctor running late",
  "doctorId": "doctor-uuid"
}
```

Testing note:

- `queue:update` and `queue:next` are emitted by the backend immediately after the relevant HTTP transition succeeds.
- `queue:alert` is emitted both from queue recalculation and from the periodic stuck-appointment monitor that runs every 5 minutes.

## 10. Error Handling

### Invalid token

- Use a tampered or expired JWT cookie.
- Expected response on protected routes: `401 Invalid token` or `401 Token expired`.

### Missing token

- Remove the `token` cookie from Postman.
- Call any protected route such as `/patients/my` or `/appointments/queue`.
- Expected response: `401 Token missing`.

### Invalid role

- Login as a role that is not allowed for the route.
- Example: a `PATIENT` calling `GET /reports/daily`.
- Expected response: `403 Forbidden`.

### Invalid input

- Send malformed body, query, or params.
- Expected response: `400 Validation failed` with field-level errors.

### Duplicate actions

- Confirm an already confirmed appointment.
- Start an appointment twice.
- Hold an appointment twice.
- Complete an already completed appointment.
- Expected response is usually `400 Invalid status transition` or a route-specific duplicate-action message such as `Appointment already started`.

## 11. Debugging Section

- Wrong route path: the backend returns `404 Not found` if you call a route that is not mounted.
- Wrong method: `GET` versus `POST` or `PATCH` matters; the route will not match otherwise.
- Missing params: routes such as `/appointments/:id/status` and `/patients/:patientId/share` require the path parameter.
- Missing cookie: protected routes require the `token` cookie.
- Using bearer auth instead of cookies: the live middleware does not use `Authorization: Bearer ...`.
- Forgetting query params: `/appointments/queue` requires both `doctorId` and `date`.
- Using the wrong role cookie: role-locked routes will return `403 Forbidden`.
- Trying to test appointment creation through HTTP: there is no create-appointment route in the mounted app, so the appointment must be seeded first.
- Expecting logout or refresh routes: they are not mounted in the current codebase.
- Hitting the global rate limiter: after enough requests in a short window, the API returns `429 Too many requests, please try again later.`

## 12. Testing Strategy

Use this strategy to keep Postman sessions predictable:

1. Open one tab for each role you need to test.
2. Log in once per role and let the cookie jar store the `token` cookie.
3. Reuse the same tab for follow-up requests that depend on the same role.
4. Switch tabs when switching roles so the cookie does not get overwritten.
5. Keep one patient tab, one receptionist tab, one nurse tab, and one doctor tab when testing the appointment lifecycle.
6. Seed or create the database records first if a route does not exist for that entity.
7. Verify side effects after every state transition by calling `GET /appointments/:id/status` or `GET /appointments/queue`.

Dependency order:

- Auth must succeed before any protected route.
- A patient must exist before you can share access.
- A requested appointment must exist before receptionist confirmation.
- Confirmation must happen before arrival.
- Arrival must happen before start.
- Start must happen before hold or complete.
- Hold must happen before return arrival and resume.
- Return arrival must happen before resume.

## 13. Final Checklist

- [ ] Health endpoint responds and database is connected
- [ ] `check-phone` works for existing and non-existing numbers
- [ ] OTP can be sent, verified, and expires correctly
- [ ] Signup creates a patient user and deletes OTP records
- [ ] Login sets the HTTP-only `token` cookie
- [ ] Protected routes reject missing or invalid cookies
- [ ] Patient record can be created
- [ ] Patient access can be shared with another user
- [ ] Appointment is seeded or otherwise available as `REQUESTED`
- [ ] Appointment can be confirmed by `RECEPTIONIST`
- [ ] Patient arrival works
- [ ] Consultation start works for `NURSE`
- [ ] Hold works for `DOCTOR`
- [ ] Return arrival and resume work
- [ ] Completion works for `DOCTOR`
- [ ] Priority override works for `RECEPTIONIST` and `NURSE`
- [ ] Queue updates are visible
- [ ] Queue alerts fire for delay and long queue
- [ ] Doctor summary works for authorized staff
- [ ] Daily report works for `ADMIN` and `RECEPTIONIST`
- [ ] Roles are enforced correctly
- [ ] Invalid input and duplicate actions return useful errors
