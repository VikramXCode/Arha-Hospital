# Auth Step 1: Check Phone and Send OTP

This document describes the first auth-module update for the backend. The existing `check-phone` API was preserved and improved, and a new `send-otp` API was added on top of the existing Prisma-backed auth flow.

## What Was Implemented

### 1. Improved `check-phone`
- The controller now trims the incoming phone value before any processing.
- Validation now rejects any phone that is not exactly 10 digits.
- Invalid phone input returns `400` with the message `Invalid phone number`.
- The service now guarantees that `name` is never `null` by falling back to an empty string.

### 2. Added `send-otp`
- A new `sendOtpService(phone)` function creates a fresh OTP record in Prisma.
- A new `sendOtpController(req, res)` endpoint accepts a phone number, validates it, and triggers OTP generation.
- Existing OTP rows for the same phone are removed before creating a new one.
- The generated OTP is logged to the console for now.

## API Endpoints Added

### `POST /auth/check-phone`
Checks whether a phone number exists in the system.

### `POST /auth/send-otp`
Generates and stores a new OTP for the provided phone number.

## Request / Response Examples

### `POST /auth/check-phone`

Request:
```json
{
  "phone": "9876543210"
}
```

Success response:
```json
{
  "success": true,
  "data": {
    "exists": true,
    "hasPassword": false,
    "name": ""
  }
}
```

Invalid phone response:
```json
{
  "success": false,
  "message": "Invalid phone number"
}
```

### `POST /auth/send-otp`

Request:
```json
{
  "phone": "9876543210"
}
```

Success response:
```json
{
  "success": true,
  "message": "OTP sent successfully"
}
```

Missing phone response:
```json
{
  "success": false,
  "message": "Phone is required"
}
```

Invalid phone response:
```json
{
  "success": false,
  "message": "Invalid phone number"
}
```

## Validation Rules

- Phone is trimmed before validation.
- Phone must match the regex `^\d{10}$`.
- Only 10-digit numeric phone numbers are accepted.
- Empty or missing phone values are rejected at the controller level.

## OTP Logic Explanation

- OTP is generated as a random 6-digit number.
- OTP expiry is set to 5 minutes from creation time.
- Any existing OTP records for the same phone are deleted first.
- A new `Otp` row is inserted with:
  - `phone`
  - `otp`
  - `expiresAt`
  - `attempts: 0`
- The OTP is printed to the server console for development use.

## Folder Structure Used

```text
arha-backend/
  copilot-docs/
    auth-step-1-check-phone-and-send-otp.md
  src/
    modules/
      auth/
        auth.controller.ts
        auth.routes.ts
        auth.service.ts
```

## Notes

- The existing `check-phone` API was not removed.
- The new OTP flow uses the existing Prisma `Otp` model in `prisma/schema.prisma`.
- OTP delivery is console-based for now and can be replaced with SMS integration later.