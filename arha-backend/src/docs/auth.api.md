# 📘 Complete Backend API Documentation (Final)

---

# 1. Auth APIs

---

## 1.1 Check Phone

POST /auth/check-phone

### Request
{
  "phone": "string"
}

### Response

Case 1: User not found
{
  "success": true,
  "data": { "exists": false }
}

Case 2: User exists, no password
{
  "success": true,
  "data": { "exists": true, "hasPassword": false, "name": "string" }
}

Case 3: User exists with password
{
  "success": true,
  "data": { "exists": true, "hasPassword": true, "name": "string" }
}

---

## 1.2 Send OTP

POST /auth/send-otp

### Request
{ "phone": "string" }

### Errors
- Rate limited
- Invalid phone

---

## 1.3 Verify OTP

POST /auth/verify-otp

### Request
{ "phone": "string", "otp": "string" }

---

## Password Rules

- Min 8 chars, uppercase, lowercase, number, special char  
- Must be validated in frontend + backend  
- Stored using bcrypt  

---

## 1.4 Login

POST /auth/login

### Request
{ "phone": "string", "password": "string" }

### Notes
- JWT in HTTP-only cookie  
- 5 failed attempts → 15 min lock  
- Expiry: 30 mins  

---

## 1.5 Logout

POST /auth/logout

---

## 1.6 Auth Middleware

- Verifies JWT  
- Attaches req.user  

---

# 2. Patient APIs

---

## 2.1 Create Patient

POST /patients

- Creates patient  
- Assigns OWNER  
- Generates ARHA ID  

---

## 2.2 Get My Patients

GET /patients/my

### Notes
- Only linked patients  
- SELF first  
- Soft-deleted excluded  

---

## 2.3 Share Access

POST /patients/:id/share

- Only OWNER  
- Adds GUARDIAN  

---

## 2.4 Remove Access

DELETE /patients/:id/access/:userId

---

## 2.5 Transfer Ownership

POST /patients/:id/transfer-ownership

### Rules
- Only to existing user  
- Relation not SELF  
- Previous owner → GUARDIAN  

---

## 2.6 Separation

POST /patients/:id/separate

### Rules
- Creates new user  
- Assigns SELF  
- Transfers ownership  

---

# 🔒 Patient Rules

- One SELF per user  
- One OWNER per patient  
- No SELF in sharing  
- Access only via mapping  

---

# 3. Appointment APIs

---

## 3.1 Request Appointment

POST /appointments

### Fields
- patientId
- hospitalId
- doctorId
- date
- preferredTime
- bookingSource

---

## 3.2 Get Appointments (NEW)

GET /appointments

### Query Params
- patientId
- date
- status

---

## 3.3 Get Appointment Details (NEW)

GET /appointments/:id

---

## 3.4 Cancel Appointment

PATCH /appointments/:id/cancel

### Rules
- WEBSITE → only creator  
- HOSPITAL → any linked user  

---

# 4. Hospital Workflow

---

## Status Flow

REQUESTED  
→ CONFIRMED  
→ ARRIVED  
→ IN_PROGRESS  
→ ON_HOLD  
→ IN_PROGRESS  
→ COMPLETED  

OR  
→ REJECTED  
→ CANCELLED  
→ RESCHEDULE_REQUESTED  

---

# 5. Roles

- RECEPTIONIST  
- NURSE  
- DOCTOR  

---

# 6. Core Fields

- startTime  
- doctorId  
- arrivalTime  
- isPresent  
- isLate  
- isReportReady  
- isReturnPatient  

---

# 7. Reception Actions

---

## Confirm

POST /appointments/:id/confirm

- Assign startTime + doctor  
- Validate doctor availability  
- Prevent overlap  

---

## Reject

POST /appointments/:id/reject

---

## Mark Arrived

PATCH /appointments/:id/arrive

- arrivalTime set  
- late calculated  

---

# 8. Nurse Actions

---

## Start Consultation

PATCH /appointments/:id/start

---

## Hold

PATCH /appointments/:id/hold

- status → ON_HOLD  

---

## Resume

PATCH /appointments/:id/resume

---

# 9. Doctor Actions

---

## Complete

PATCH /appointments/:id/complete

- Confirmation required  
- Only doctor allowed  

---

# 10. Reschedule

---

## Request

POST /appointments/:id/reschedule-request

---

## Approve

POST /appointments/:id/reschedule-approve

---

## Reject (NEW)

POST /appointments/:id/reschedule-reject

---

# 11. Queue System

---

## Priority

1. ON_TIME  
2. RETURN  
3. LATE  

---

## Rules

- Only ARRIVED patients eligible  
- Late decided at arrival  
- No auto queue jump  

---

# 12. Return Patient Flow

---

- IN_PROGRESS → ON_HOLD  
- test complete → isReportReady = true  
- nurse verifies → ARRIVED  
- → RETURN queue  

---

# 13. Validation Rules

---

- No doctor overlap  
- Valid status transitions only  
- Role-based access required  

---

# 14. System Rules

---

- No auto-arrival  
- No auto-resume  
- No invalid transitions  
- Always manual control  

---

# 15. Audit Fields (IMPORTANT)

Add in all tables:

- createdAt  
- updatedAt  
- createdBy  
- updatedBy  

---

# 16. Soft Delete

- isDeleted = true  
- Always filter out  

---

# 💬 FINAL SUMMARY

- Auth ✔  
- Patient system ✔  
- Ownership ✔  
- Appointment ✔  
- Hospital workflow ✔  
- Queue ✔  
- Edge cases ✔  
- Missing gaps fixed ✔  

---