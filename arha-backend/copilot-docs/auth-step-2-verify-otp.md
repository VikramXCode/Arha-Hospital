# Auth Step 2: Verify OTP

## Overview

This step adds OTP verification to the auth module. The implementation uses the existing Prisma `Otp` model and keeps all existing auth APIs intact. The new flow validates the submitted phone number, looks up the stored OTP record, enforces expiry and attempt limits, and removes the OTP once verification succeeds.

## API Endpoint

### `POST /auth/verify-otp`

This endpoint verifies a phone number and OTP pair.

## Request Example

```json
{
  "phone": "9876543210",
  "otp": "123456"
}
```

## Response Example

Success:

```json
{
  "success": true,
  "message": "OTP verified successfully"
}
```

Validation error:

```json
{
  "success": false,
  "message": "Phone and OTP are required"
}
```

OTP failure example:

```json
{
  "success": false,
  "message": "Invalid OTP"
}
```

## Error Cases

- `Invalid phone number` - the phone does not match the required 10-digit format.
- `OTP not found` - no OTP record exists for the provided phone.
- `OTP expired` - the stored OTP is past `expiresAt`; it is deleted before returning the error.
- `Too many attempts` - the stored record has already reached 5 failed attempts.
- `Invalid OTP` - the submitted OTP does not match the stored value; attempts are incremented.

## OTP Rules

- Phone numbers must contain exactly 10 digits.
- OTP records expire 5 minutes after creation.
- A maximum of 5 failed attempts is allowed per OTP record.
- A successful verification deletes the OTP record immediately.
- Each wrong OTP submission increments the `attempts` counter.

## Logic Explanation

1. The controller trims `phone` and `otp` and checks that both values exist.
2. The service validates the phone format again before touching the database.
3. The service loads the OTP record by `phone`.
4. If no record exists, it throws `OTP not found`.
5. If the OTP is expired, the record is deleted and `OTP expired` is thrown.
6. If failed attempts are already 5 or more, the service throws `Too many attempts`.
7. If the OTP does not match, the service increments `attempts` and throws `Invalid OTP`.
8. If the OTP matches, the record is deleted and the service returns success.

## Files Modified

- `src/modules/auth/auth.service.ts`
- `src/modules/auth/auth.controller.ts`
- `src/modules/auth/auth.routes.ts`
- `copilot-docs/auth-step-2-verify-otp.md`