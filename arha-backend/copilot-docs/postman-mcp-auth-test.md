# Auth API Test Run (Postman MCP Workflow)

## Test Target

- Base URL: `http://localhost:3000`
- Auth flow under test:
  - `POST /auth/send-otp`
  - `POST /auth/verify-otp`
  - `POST /auth/signup`
  - `POST /auth/login`

## Requests Executed

### 1) Send OTP (initial run)

Request:

```http
POST /auth/send-otp
Content-Type: application/json

{
  "phone": "9876543210"
}
```

Response:

```json
{
  "success": false,
  "message": "Internal server error"
}
```

### 2) Send OTP (after fix)

Request:

```http
POST /auth/send-otp
Content-Type: application/json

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

### 3) OTP Extraction

From server logs:

```text
OTP for 9876543210: 568499
```

### 4) Verify OTP

Request:

```http
POST /auth/verify-otp
Content-Type: application/json

{
  "phone": "9876543210",
  "otp": "568499"
}
```

Response:

```json
{
  "success": true,
  "message": "OTP verified successfully"
}
```

### 5) Signup (existing account edge case)

Request:

```http
POST /auth/signup
Content-Type: application/json

{
  "phone": "9876543210",
  "name": "Vikram",
  "password": "Strong@123"
}
```

Response:

```json
{
  "success": false,
  "message": "User already exists"
}
```

### 6) Login for existing user with null password state

Request:

```http
POST /auth/login
Content-Type: application/json

{
  "phone": "9876543210",
  "password": "Strong@123"
}
```

Response:

```json
{
  "success": false,
  "message": "Please complete signup first"
}
```

## Clean Positive Flow (fresh phone)

To validate the full OTP-signup-login implementation without legacy data conflicts, a fresh phone was used.

### 1) Send OTP

Request:

```http
POST /auth/send-otp
Content-Type: application/json

{
  "phone": "9876543211"
}
```

Response:

```json
{
  "success": true,
  "message": "OTP sent successfully"
}
```

Server log OTP:

```text
OTP for 9876543211: 404634
```

### 2) Verify OTP

Request:

```http
POST /auth/verify-otp
Content-Type: application/json

{
  "phone": "9876543211",
  "otp": "404634"
}
```

Response:

```json
{
  "success": true,
  "message": "OTP verified successfully"
}
```

### 3) Signup

Request:

```http
POST /auth/signup
Content-Type: application/json

{
  "phone": "9876543211",
  "name": "Vikram",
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

### 4) Login

Request:

```http
POST /auth/login
Content-Type: application/json

{
  "phone": "9876543211",
  "password": "Strong@123"
}
```

Response:

```json
{
  "success": true,
  "user": {
    "id": "47b4b7d6-1bea-4129-8c67-8e0e7c24a66c",
    "name": "Vikram",
    "phone": "9876543211",
    "role": "PATIENT"
  }
}
```

## Negative Tests

### A) Signup without OTP

Request:

```http
POST /auth/signup
Content-Type: application/json

{
  "phone": "9876543222",
  "name": "NoOtp",
  "password": "Strong@123"
}
```

Response:

```json
{
  "success": false,
  "message": "OTP not verified or expired"
}
```

### B) Login with wrong password

Request:

```http
POST /auth/login
Content-Type: application/json

{
  "phone": "9876543211",
  "password": "Wrong@123"
}
```

Response:

```json
{
  "success": false,
  "message": "Invalid credentials"
}
```

### C) Login without signup

Request:

```http
POST /auth/login
Content-Type: application/json

{
  "phone": "9876543223",
  "password": "Strong@123"
}
```

Response:

```json
{
  "success": false,
  "message": "User not found"
}
```

## Failures Found and Fixes Applied

### Failure 1: Internal server error on send-otp

Root cause:
- DB schema mismatch (`Otp.isVerified` missing in database table)

Fix:
- Ran `npx prisma db push`
- Regenerated client with `npx prisma generate`

### Failure 2: TypeScript compile failed on startup

Root cause:
- Missing bcrypt types in strict TypeScript mode

Fix:
- Installed `@types/bcrypt`

### Failure 3: Original test phone had legacy account state

Observed:
- `signup` returned `User already exists`
- `login` returned `Please complete signup first`

Resolution:
- Re-ran positive flow with fresh phone `9876543211` to verify implementation correctness

## Final Working Flow

- Server is running at `http://localhost:3000`
- Auth flow is working end-to-end for new users:
  - `send-otp` ✅
  - `verify-otp` ✅
  - `signup` ✅
  - `login` ✅
- Negative scenarios return expected errors.