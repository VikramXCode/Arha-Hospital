# Auth Full Redesign

## Overview

The authentication system was redesigned to split responsibilities clearly:

- OTP flow for signup eligibility
- Password flow for login

The old `complete-auth` endpoint has been removed from routing and replaced with explicit `signup` and `login` APIs.

## Old vs New Flow

### Old Flow

- `send-otp` generated OTP
- `verify-otp` validated OTP and deleted the record
- `complete-auth` handled both user creation and login token creation

### New Flow

- `send-otp` generates OTP
- `verify-otp` validates OTP and marks it verified (`isVerified = true`)
- `signup` is allowed only when OTP is verified
- `login` works only with phone + password

## Signup Flow Diagram

```mermaid
flowchart TD
  A[POST /auth/send-otp] --> B[OTP saved with isVerified=false]
  B --> C[POST /auth/verify-otp]
  C --> D[OTP match => isVerified=true]
  D --> E[POST /auth/signup]
  E --> F[Validate phone, name, password rules]
  F --> G[Check OTP isVerified=true]
  G --> H[Check user does not exist]
  H --> I[Hash password with bcrypt]
  I --> J[Create PATIENT user]
  J --> K[Delete OTP]
  K --> L[Signup successful]
```

## Login Flow Diagram

```mermaid
flowchart TD
  A[POST /auth/login] --> B[Validate phone and password]
  B --> C[Find user by phone]
  C --> D[Compare password using bcrypt.compare]
  D --> E[Generate JWT 30m]
  E --> F[Set httpOnly cookie]
  F --> G[Return sanitized user]
```

## Security Improvements

- Signup is blocked unless OTP is verified.
- OTP verification no longer immediately deletes the OTP; it marks verification state safely.
- Password is required for login and checked with `bcrypt.compare`.
- Password is hashed with bcrypt before storing.
- Password is never returned in API responses.
- OTP record is deleted after successful signup to prevent reuse.

## API Endpoints

- `POST /auth/send-otp`
- `POST /auth/verify-otp`
- `POST /auth/signup`
- `POST /auth/login`

## API Request/Response Examples

### 1. Send OTP

Request:
```json
{
  "phone": "9876543210"
}
```

Response:
```json
{
  "success": true,
  "message": "OTP sent successfully"
}
```

### 2. Verify OTP

Request:
```json
{
  "phone": "9876543210",
  "otp": "123456"
}
```

Response:
```json
{
  "success": true,
  "message": "OTP verified successfully"
}
```

### 3. Signup

Request:
```json
{
  "phone": "9876543210",
  "name": "Rahul",
  "password": "Strong@123"
}
```

Response:
```json
{
  "success": true,
  "message": "Signup successful"
}
```

### 4. Login

Request:
```json
{
  "phone": "9876543210",
  "password": "Strong@123"
}
```

Response:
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

## Why Complete-Auth Was Removed

`complete-auth` mixed account creation and session creation in one endpoint, which made flow ownership less strict. The new design separates concerns:

- OTP verification only certifies phone ownership
- Signup creates account with password
- Login authenticates with password and issues session token

This structure is easier to reason about, safer, and aligns with standard auth design patterns.

## Files Modified

- `prisma/schema.prisma`
- `src/modules/auth/auth.service.ts`
- `src/modules/auth/auth.controller.ts`
- `src/modules/auth/auth.routes.ts`
- `copilot-docs/auth-full-redesign.md`