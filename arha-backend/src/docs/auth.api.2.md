## Auth APIs

### 1. Check Phone

POST /auth/check-phone

#### Request
{
  "phone": "string"
}

#### Response

Case 1: User not found
{
  "success": true,
  "data": {
    "exists": false
  }
}

Case 2: User exists, no password
{
  "success": true,
  "data": {
    "exists": true,
    "hasPassword": false,
    "name": "string"
  }
}

Case 3: User exists with password
{
  "success": true,
  "data": {
    "exists": true,
    "hasPassword": true,
    "name": "string"
  }
}

### 2. Send OTP

POST /auth/send-otp

#### Request
{
  "phone": "string"
}

#### Response
{
  "success": true,
  "message": "OTP sent successfully"
}

#### Errors

Rate limit exceeded
{
  "success": false,
  "message": "Too many OTP requests. Try later."
}

Invalid phone
{
  "success": false,
  "message": "Invalid phone number"
}

### 3. Verify OTP

POST /auth/verify-otp

#### Request
{
  "phone": "string",
  "otp": "string"
}

#### Response
{
  "success": true,
  "message": "OTP verified successfully"
}

#### Errors

Invalid OTP
{
  "success": false,
  "message": "Invalid OTP"
}

OTP expired
{
  "success": false,
  "message": "OTP expired"
}

Too many attempts
{
  "success": false,
  "message": "Too many attempts. Request new OTP"
}

### Password Rules (Applicable for Set Password & Reset Password)

#### Validation

Password must satisfy the following:

- Minimum 8 characters  
- At least 1 uppercase letter  
- At least 1 lowercase letter  
- At least 1 number  
- At least 1 special character  

---

#### Notes

- Frontend should provide real-time validation while typing  
- Backend MUST enforce these rules before saving  
- Password must be hashed using bcrypt before storing  

---

#### Error Response

Weak password
{
  "success": false,
  "message": "Password must be at least 8 characters and include uppercase, lowercase, number, and special character"
}

### 5. Login

POST /auth/login

#### Request
{
  "phone": "string",
  "password": "string"
}

#### Response
{
  "success": true,
  "message": "Login successful"
}

#### Errors

Invalid credentials
{
  "success": false,
  "message": "Invalid credentials"
}

Account locked
{
  "success": false,
  "message": "Account temporarily locked. Try later."
}

#### Notes

- JWT is generated and stored in an HTTP-only cookie  
- Token expiry: 30 minutes  
- Failed attempts are tracked  
- After 5 failed attempts → account is blocked for 15 minutes  
- On successful login → failed attempts are reset

### Cookie Configuration (JWT Storage)

JWT is stored in an HTTP-only cookie with the following configuration:

- httpOnly: true  
- secure: true (in production only)  
- sameSite: strict  
- maxAge: 30 minutes  

---

#### Explanation

- httpOnly: Prevents JavaScript from accessing the cookie (protects against XSS attacks)  
- secure: Cookie is sent only over HTTPS (enabled in production environment)  
- sameSite: strict → prevents CSRF attacks by restricting cross-site requests  
- maxAge: Cookie expires after 30 minutes (aligned with session timeout)  

---

#### Environment Behavior

Development (localhost):
- secure = false  
- Cookies work over HTTP  

Production (live server):
- secure = true  
- Cookies only work over HTTPS  

---

#### Recommended Implementation

{
  "httpOnly": true,
  "secure": "process.env.NODE_ENV === 'production'",
  "sameSite": "strict",
  "maxAge": 1800000
}

### 6. Logout

POST /auth/logout

#### Request
(No request body)

#### Response
{
  "success": true,
  "message": "Logged out successfully"
}

#### Notes

- Clears the JWT cookie  
- User must login again to access protected routes

### 7. Authentication Middleware

#### Purpose
Verify if the user is authenticated using JWT stored in cookies.

---

#### Behavior

- Reads JWT from HTTP-only cookie  
- Verifies token validity  
- Extracts user information  
- Attaches user to request (req.user)  

---

#### Unauthorized Response

{
  "success": false,
  "message": "Unauthorized"
}

---

#### Notes

- Must be applied to all protected routes  
- Token expiry: 30 minutes

### 8. Create Patient (Add Member)

POST /patients

#### Request
{
  "name": "string",
  "dob": "YYYY-MM-DD",
  "gender": "string",
  "relation": "string"
}

#### Response
{
  "success": true,
  "data": {
    "patientId": "string",
    "patientCode": "string",
    "name": "string"
  }
}

#### Notes

- Creates a new patient profile  
- Generates unique patientCode (ARHA ID)  
- Logged-in user becomes OWNER  
- Relation is from the user's perspective (e.g., FATHER, MOTHER, SELF)  
- Requires authentication




### Patient & Access Rules

---

#### SELF Relation Rules

- "SELF" relation is automatically assigned when a user account is created  
- Each user must have exactly ONE SELF patient (their own profile)  
- "SELF" is NOT allowed in Add Member or Share Access APIs  
- Backend must reject any request with relation = SELF in those flows  

---

#### Add Member Rules

- Add Member is used only for creating profiles of family members  
- Relation must be explicitly provided (e.g., FATHER, MOTHER, SON)  
- "SELF" relation is strictly not allowed  

---

#### Separation Rules

- Separation creates a new user account for an existing patient  
- The new user is assigned relation = SELF  
- Ownership is transferred to the new user  
- The previous owner becomes GUARDIAN  
- Existing relations (e.g., FATHER, MOTHER) are preserved and not modified  

---

#### Access Control Rules

- Users can only access patients they are linked to via UserPatient mapping  
- Unlinked users must not be able to view or modify patient data  

---

#### Default Patient Behavior

- SELF patient must be selected by default after login  
- If SELF does not exist → select the first available patient  

---

#### Data Integrity Rules

- Each patient must have exactly ONE OWNER at any time  
- A patient can have multiple GUARDIANS  
- Soft-deleted patients must not be returned in APIs  

---

### 9. Get My Patients

GET /patients/my

#### Request
(No request body — requires authentication via JWT cookie)

---

#### Response
{
  "success": true,
  "data": [
    {
      "patientId": "string",
      "patientCode": "string",
      "name": "string",
      "role": "OWNER | GUARDIAN",
      "relation": "string",
      "isOwner": true,
      "isSelf": true
    }
  ]
}

---

#### Field Description

- patientId: Unique identifier of the patient  
- patientCode: ARHA ID (e.g., ARHA-0001)  
- name: Patient name  
- role: Role of the user for this patient (OWNER or GUARDIAN)  
- relation: Relationship of the user to the patient (e.g., SELF, FATHER, MOTHER)  
- isOwner: Indicates if the user is the OWNER  
- isSelf: Indicates if this patient is the user's own profile  

---

#### Notes

- Returns all patients linked to the logged-in user  
- Requires authentication middleware  
- Only patients linked via UserPatient mapping are returned  
- Soft-deleted patients must NOT be included  

---

#### Business Rules

- Each user must have exactly ONE SELF patient  
- SELF is automatically created during account creation  
- SELF relation is not allowed in Add Member or Share APIs  
- Users can only access patients they are explicitly linked to  

---

#### Default Selection Behavior (Frontend)

- If a SELF patient exists → it must be selected by default  
- If no SELF patient exists → select the first available patient  

---

#### Ordering (Recommended)

- SELF patient should appear first in the list  
- Remaining patients can be sorted by creation date  

---

#### Empty State

- If no patients are linked → return an empty array

### 10. Share Access

POST /patients/:patientId/share

#### Request
{
  "phone": "string"
}

#### Response
{
  "success": true,
  "message": "Access shared successfully"
}

---

#### Errors

User not owner
{
  "success": false,
  "message": "Only owner can share access"
}

User not found
{
  "success": false,
  "message": "User not found"
}

Already linked
{
  "success": false,
  "message": "User already has access"
}

---

#### Notes

- Only OWNER can share access  
- Target user must already have an account  
- No OTP required  
- Target user is added as GUARDIAN  
- Cannot share access to self

### 11. Remove Access

DELETE /patients/:patientId/access/:userId

#### Request
(No request body)

#### Response
{
  "success": true,
  "message": "Access removed successfully"
}

---

#### Errors

User not owner
{
  "success": false,
  "message": "Only owner can remove access"
}

User not linked
{
  "success": false,
  "message": "User not linked to this patient"
}

Cannot remove owner
{
  "success": false,
  "message": "Cannot remove owner"
}

---

#### Notes

- Only OWNER can remove access  
- Target user must be a GUARDIAN  
- OWNER cannot remove themselves  
- Requires authentication

### 12. Transfer Ownership

POST /patients/:patientId/transfer-ownership

---

#### Request
{
  "phone": "string"
}

---

#### Response
{
  "success": true,
  "message": "Ownership transferred successfully"
}

---

#### Errors

User not owner
{
  "success": false,
  "message": "Only owner can transfer ownership"
}

User not found
{
  "success": false,
  "message": "User not found"
}

Cannot transfer to self
{
  "success": false,
  "message": "Cannot transfer ownership to self"
}

Already owner
{
  "success": false,
  "message": "User is already the owner"
}

Invalid operation
{
  "success": false,
  "message": "Account does not exist for this number. Use separation instead."
}

---

### Verification Rules

- Only OWNER OTP is required  

---

### Ownership Transfer Behavior

#### Target user must already have an account

- Ownership can only be transferred to an existing user  
- If no account exists for the given phone number:
  - The request must be rejected  
  - The client should use the Separation API instead  

---

#### Case 1 — Target user already linked

- Their existing relation is preserved  
- Their role is updated to OWNER  

---

#### Case 2 — Target user not linked

- A new UserPatient entry is created  
- Role is set to OWNER  
- Relation is initially NULL  
- The user must set their relation on first access  
- Relation must NOT be SELF  

---

#### Previous Owner Behavior

- The previous owner becomes GUARDIAN  
- Their existing relation is preserved  

---

### Relation Rules

- "SELF" must NOT be assigned during ownership transfer  
- Existing relations must not be modified  
- If relation is not available, it must be collected on first access  
- A user can have only one SELF patient (assigned during account creation)  

---

### Access & Permission Rules

- Only OWNER can initiate ownership transfer  
- GUARDIAN cannot transfer ownership  
- Cannot transfer ownership to self  
- Target user must have an existing account  
- Patient must always have exactly one OWNER  

---

### Data Integrity Rules

- Ownership transfer must be performed in a database transaction (atomic operation)  
- No partial updates should occur  
- Existing relations must not be overwritten unintentionally  

---

### Notes

- OWNER represents control over the patient account  
- SELF represents the identity of the user's own profile  
- SELF is assigned only during account creation (handled in Separation or Signup)

### 13. Separation

POST /patients/:patientId/separate

---

#### Request
{
  "phone": "string"
}

---

#### Response
{
  "success": true,
  "message": "Account separated successfully"
}

---

#### Errors

User not owner
{
  "success": false,
  "message": "Only owner can perform separation"
}

Account already exists
{
  "success": false,
  "message": "Account already exists for this number. Use ownership transfer instead."
}

Invalid OTP
{
  "success": false,
  "message": "Invalid OTP"
}

---

### Verification Rules

- Target phone OTP is required  
- OWNER OTP is required  

---

### Separation Behavior

- Separation is only allowed if the phone number does NOT already have an account  

---

#### Steps

1. Create a new user account for the given phone number  
2. Assign a SELF patient profile to the new user (their own identity)  
3. Link the new user to the existing patient with:
   - role = OWNER  
   - relation = SELF  

---

#### Previous Owner Behavior

- The previous owner becomes GUARDIAN  
- Their existing relation is preserved  

---

### Relation Rules

- "SELF" is assigned only during separation (new account creation)  
- Existing users must never be assigned SELF again  
- A user can have only one SELF patient  

---

### Access & Permission Rules

- Only OWNER can initiate separation  
- Cannot separate to a number that already has an account  
- Patient must always have exactly one OWNER  

---

### Data Integrity Rules

- Separation must be performed in a database transaction (atomic operation)  
- No partial updates should occur  

---

### Notes

- Separation creates an independent account for the patient  
- This is typically used when a member (e.g., child) gets their own phone  
- For existing users, use Transfer Ownership instead

### 14. Request Appointment

POST /appointments

---

#### Request
{
  "patientId": "string",
  "hospitalId": "string",
  "doctorId": "string",
  "date": "YYYY-MM-DD",
  "preferredTime": "MORNING | AFTERNOON | EVENING",
  "description": "string",

  "bookingSource": "WEBSITE | HOSPITAL",

  "bookedByUserId": "string | null",
  "bookedByName": "string | null",
  "bookedByPhone": "string | null"
}

---

#### Response
{
  "success": true,
  "data": {
    "appointmentId": "string",
    "status": "REQUESTED"
  }
}

---

#### Errors

No access
{
  "success": false,
  "message": "You do not have access to this patient"
}

Invalid date
{
  "success": false,
  "message": "Invalid appointment date"
}

Invalid input
{
  "success": false,
  "message": "Invalid request data"
}

---

### Booking Source Behavior

---

#### Case 1 — WEBSITE Booking

- bookingSource must be "WEBSITE"  
- bookedByUserId is required (logged-in user)  
- bookedByName and bookedByPhone are optional  

---

#### Case 2 — HOSPITAL Booking

- bookingSource must be "HOSPITAL"  

---

##### If user is identified (via phone or ARHA ID):

- bookedByUserId is set  
- bookedByName and bookedByPhone can be optional  

---

##### If user is NOT identified (walk-in):

- bookedByUserId = null  
- bookedByName is required  
- bookedByPhone is required  

---

### Reception Flow (HOSPITAL)

---

##### Input Methods

- Mobile number  
- Patient ID (ARHA ID)  

---

##### Mobile Number Flow

- Fetch user  
- Show linked patients  
- Select patient  
- bookedByUserId is set  

---

##### ARHA ID Flow

- Fetch patient  
- Show linked users (OWNER and GUARDIANS)  

---

###### If user matches:

- Select user  
- bookedByUserId is set  

---

###### If user is not listed:

- Select "Other"  
- Collect:
  - Name  
  - Mobile number  

- Store:
  - bookedByUserId = null  
  - bookedByName  
  - bookedByPhone  

---

### Appointment Behavior

- Appointment is created with status = REQUESTED  
- User provides preferredTime, not exact slot  
- Exact time is assigned later by hospital  

---

### Preferred Time

- MORNING  
- AFTERNOON  
- EVENING  

---

### Description

- Used to describe symptoms or reason for visit  
- Optional but recommended  

---

### Access Control Rules

- WEBSITE:
  - User must be linked to the patient (OWNER or GUARDIAN)  

- HOSPITAL:
  - Can book for any patient using ARHA ID or valid flow  

---

### Data Integrity Rules

- Do NOT auto-link users during hospital booking  
- Do NOT assign relation during booking  
- bookingSource must always be stored  
- bookedByUserId should be used when possible  

---

### Notifications

- Notify OWNER and GUARDIANS when:
  - Appointment is created via HOSPITAL  
- Include:
  - bookedByName  
  - bookedByPhone  

---

### Notes

- REQUESTED status means pending confirmation  
- Final confirmation is done by hospital/receptionist  
- assignedTime will be added later after confirmation

### 16. Cancel Appointment

PATCH /appointments/:appointmentId/cancel

---

#### Request
{
  "reason": "string"
}

---

#### Response
{
  "success": true,
  "message": "Appointment cancelled successfully"
}

---

#### Errors

No access
{
  "success": false,
  "message": "You do not have access to this appointment"
}

Not allowed
{
  "success": false,
  "message": "You are not allowed to cancel this appointment"
}

Invalid status
{
  "success": false,
  "message": "Appointment cannot be cancelled"
}

---

### Cancellation Permission Rules

---

#### Case 1 — WEBSITE Booking

- Only the user who created the appointment (bookedByUserId) can cancel  
- Other linked users (OWNER / GUARDIAN) are NOT allowed to cancel  

---

#### Case 2 — HOSPITAL Booking

- Any user linked to the patient (OWNER or GUARDIAN) can cancel  
- Applies to both identified users and walk-in bookings  

---

### Allowed Status

- REQUESTED  
- CONFIRMED  

---

### Not Allowed

- COMPLETED  
- CANCELLED  
- REJECTED  
- IN_PROGRESS  

---

### Behavior

- Appointment status is updated to CANCELLED  
- Cancellation reason is stored  
- cancelledByUserId is recorded (if user is logged in)  
- cancelledAt timestamp is recorded  

---

### Access Control Rules

- User must be linked to the patient (OWNER or GUARDIAN)  
- Unlinked users must not be able to cancel  

---

### Additional Fields (Recommended)

- cancelledByUserId: string  
- cancelledAt: datetime  
- cancelReason: string  

---

### Notifications

- If appointment is CONFIRMED:
  - Notify hospital/reception  

- Notify OWNER and GUARDIANS:
  - Include cancellation details  

---

### Notes

- Cancellation is allowed only before completion or active consultation  
- Ensures accountability for WEBSITE bookings  
- Provides flexibility for HOSPITAL bookings  
- Operation must be atomic (no partial updates)

# 17. Hospital & Nurse Workflow System

---

## 🎯 Overview

This module manages the real-time hospital workflow involving:

- Receptionist (scheduling & arrival)
- Nurse (queue management & patient handling)
- Doctor (consultation & completion)

The system is designed to reflect real-world OP (Outpatient) flow.

---

# 🧠 Roles & Responsibilities

---

## 🟢 Receptionist

- Confirm / Reject appointments  
- Assign:
  - startTime  
  - doctor  
- Mark patient as ARRIVED  
- Handle rescheduling  

---

## 🟡 Nurse

- View queue of patients  
- Call next patient  
- Start consultation (IN_PROGRESS)  
- Handle ON_HOLD patients  
- Mark return patients as ARRIVED  
- Manage queue priority  

---

## 🔵 Doctor

- Conduct consultation  
- Add prescription / diagnosis  
- Send patient for tests (ON_HOLD)  
- Mark consultation as COMPLETED  

---

# 🔄 Appointment Status Flow

text REQUESTED → CONFIRMED → ARRIVED → IN_PROGRESS → ON_HOLD → IN_PROGRESS → COMPLETED  → REJECTED → CANCELLED 

---

# 📌 Core Fields

- startTime: string  
- doctorId: string  
- arrivalTime: datetime | null  
- isPresent: boolean  
- isLate: boolean  
- isReportReady: boolean  
- isReturnPatient: boolean  

---

# 🏥 Reception Flow

---

## Mark Arrival

- Reception identifies patient via:
  - Mobile number OR  
  - ARHA ID  

- Action:
  - Click → "Mark ARRIVED"

---

## Backend Behavior

- arrivalTime = current time  
- isPresent = true  

---

## Late Calculation

- Late is calculated ONLY at arrival  

text if (arrivalTime > startTime + graceTime)     → isLate = true else     → isLate = false 

- graceTime is configurable (recommended: 15 minutes)

---

# 👩‍⚕️ Nurse Workflow

---

## Queue Categories

Patients are grouped into:

1. 🟢 ON_TIME (Arrived within grace time)  
2. 🟡 RETURN (Returned after ON_HOLD)  
3. 🔴 LATE (Arrived after grace time)  

---

## Priority Order

text ON_TIME → RETURN → LATE 

---

## Start Consultation

- Nurse selects patient  
- Click → "Start Consultation"  

text status → IN_PROGRESS 

---

# 🧪 Test / Hold Flow

---

## When doctor sends for test

text IN_PROGRESS → ON_HOLD 

---

## When test is completed

- System updates:

text isReportReady = true 

- Status remains ON_HOLD  

---

## Nurse View

text ON_HOLD (Reports Ready) 

---

## When patient returns

- Nurse verifies physically  
- Click → "Mark ARRIVED"

---

## Backend Update

text isPresent = true isReturnPatient = true 

- Patient moves to RETURN queue  

---

## Important Rules

- Reports ready ≠ patient arrived  
- Arrival must be manually confirmed by nurse  
- No automatic arrival  

---

# 🔁 Resume Consultation

text ON_HOLD → IN_PROGRESS 

- Triggered by nurse  

---

# ✅ Complete Consultation

- Doctor clicks → "Complete"  
- System asks for confirmation  

text IN_PROGRESS → COMPLETED 

---

## Important Rule

- COMPLETED is only set by doctor  
- Payment is NOT tied to completion  

---

# ⛔ Rejection Rules

- Only REQUESTED appointments can be rejected  

---

# 🔄 Rescheduling

---

## Patient Flow

- Patient requests reschedule  
- Status → RESCHEDULE_REQUESTED  

---

## Reception Flow

- Reception approves/rejects  

If approved:
- Update startTime  
- Status → CONFIRMED  

---

# 🧠 Queue Behavior Rules

---

## General Rules

- Only ARRIVED patients are eligible for consultation  
- ON_HOLD patients are removed from active queue  
- RETURN patients must be manually re-added  

---

## Late Patients

- Determined at arrival time only  
- Never auto-promoted in queue  
- Can be manually selected by nurse/doctor  

---

## No Automatic Actions

- No auto ARRIVED  
- No auto queue jumping  
- No auto resume  

---

# 🔔 Notifications (Recommended)

- On CONFIRM → notify patient  
- On REJECT → notify patient  
- On CANCEL → notify hospital  
- On REPORT READY → notify patient  

---

# ⚠️ Critical System Rules

- System must not assume physical presence  
- Arrival must always be manually marked  
- Queue priority must be preserved  
- All transitions must be valid (no skipping states)  
- All actions must be role-restricted  

---

# 💬 Summary

- Reception controls entry (ARRIVED)  
- Nurse controls flow (queue & transitions)  
- Doctor controls medical actions (consultation & completion)  
- System supports real-world unpredictability (late, return, tests)

# 18. Hospital & Nurse Action APIs

---

## 1. Confirm Appointment (Reception)

POST /appointments/:appointmentId/confirm

---

### Request
{
  "startTime": "HH:MM",
  "doctorId": "string"
}

---

### Response
{
  "success": true,
  "message": "Appointment confirmed successfully"
}

---

### Errors

Invalid status
{
  "success": false,
  "message": "Only requested appointments can be confirmed"
}

---

### Behavior

- status → CONFIRMED  
- startTime is assigned  
- doctorId is assigned  

---

## 2. Reject Appointment (Reception)

POST /appointments/:appointmentId/reject

---

### Request
{
  "reason": "string"
}

---

### Response
{
  "success": true,
  "message": "Appointment rejected"
}

---

### Behavior

- status → REJECTED  
- reason stored  

---

## 3. Mark Arrived (Reception / Nurse)

PATCH /appointments/:appointmentId/arrive

---

### Response
{
  "success": true,
  "message": "Patient marked as arrived"
}

---

### Behavior

- arrivalTime = now  
- isPresent = true  

---

### Late Logic

- If arrivalTime > startTime + graceTime  
  → isLate = true  

---

## 4. Start Consultation (Nurse)

PATCH /appointments/:appointmentId/start

---

### Response
{
  "success": true,
  "message": "Consultation started"
}

---

### Behavior

- status → IN_PROGRESS  

---

### Rules

- Only ARRIVED patients can be started  

---

## 5. Hold Appointment (Doctor / Nurse)

PATCH /appointments/:appointmentId/hold

---

### Request
{
  "reason": "string"
}

---

### Response
{
  "success": true,
  "message": "Appointment put on hold"
}

---

### Behavior

- status → ON_HOLD  
- isPresent = false  

---

## 6. Resume Appointment (Nurse)

PATCH /appointments/:appointmentId/resume

---

### Response
{
  "success": true,
  "message": "Consultation resumed"
}

---

### Behavior

- status → IN_PROGRESS  

---

### Rules

- Only ON_HOLD + ARRIVED patients can be resumed  

---

## 7. Complete Appointment (Doctor)

PATCH /appointments/:appointmentId/complete

---

### Response
{
  "success": true,
  "message": "Consultation completed"
}

---

### Behavior

- status → COMPLETED  

---

### Rules

- Must confirm before completing  
- Only doctor can complete  

---

## 8. Reschedule Request (Patient)

POST /appointments/:appointmentId/reschedule-request

---

### Request
{
  "newDate": "YYYY-MM-DD",
  "preferredTime": "MORNING | AFTERNOON | EVENING"
}

---

### Response
{
  "success": true,
  "message": "Reschedule request sent"
}

---

### Behavior

- status → RESCHEDULE_REQUESTED  

---

## 9. Reschedule Approval (Reception)

POST /appointments/:appointmentId/reschedule-approve

---

### Request
{
  "startTime": "HH:MM"
}

---

### Response
{
  "success": true,
  "message": "Reschedule approved"
}

---

### Behavior

- startTime updated  
- status → CONFIRMED  

---

## 10. Queue Rules

---

### Priority Order

1. ON_TIME  
2. RETURN (ON_HOLD → ARRIVED)  
3. LATE  

---

### Important Conditions

- Only ARRIVED patients are eligible  
- ON_HOLD patients are removed from queue  
- RETURN patients must be manually marked ARRIVED  
- Late is calculated only during arrival  

---

## 11. Critical Rules

- No automatic arrival  
- No automatic queue jumping  
- No invalid status transitions  
- Roles must be enforced strictly  

---

## 12. Status Flow

REQUESTED  
→ CONFIRMED  
→ ARRIVED  
→ IN_PROGRESS  
→ ON_HOLD  
→ IN_PROGRESS  
→ COMPLETED  

→ REJECTED  
→ CANCELLED  
→ RESCHEDULE_REQUESTED  

---

