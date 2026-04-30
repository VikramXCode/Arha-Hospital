# Auth Step 3: Complete Auth

## Overview

This step adds the final auth action after OTP verification. The endpoint handles both login and signup behavior in one flow:

- If a user already exists for the phone number, the existing account is used.
- If no user exists, a new patient account is created.
- In both cases, the API returns a JWT token and sets it in an HTTP-only cookie.

This keeps the existing OTP APIs unchanged while adding the final authenticated session creation step.

## Flow Explanation

### Login Flow

1. The client verifies the OTP first.
2. The client calls `POST /auth/complete-auth` with the phone number.
3. The service finds the existing user.
4. A JWT token is generated for that user.
5. The token is stored in a secure HTTP-only cookie.
6. The API returns the user object.

### Signup Flow

1. The client verifies the OTP first.
2. The client calls `POST /auth/complete-auth` with the phone number and an optional name.
3. If no user exists for that phone number, a new user is created.
4. The new user is saved with `role = PATIENT`.
5. A JWT token is generated for the new user.
6. The token is stored in a secure HTTP-only cookie.
7. The API returns the created user object.

## API Request / Response

### Endpoint

`POST /auth/complete-auth`

### Request Example

```json
{
  "phone": "9876543210",
  "name": "Rahul Sharma"
}
```

### Success Response

```json
{
  "success": true,
  "user": {
    "id": "uuid-value",
    "name": "Rahul Sharma",
    "phone": "9876543210",
    "password": null,
    "role": "PATIENT",
    "isBlocked": false,
    "createdAt": "2026-04-24T12:00:00.000Z",
    "updatedAt": "2026-04-24T12:00:00.000Z"
  }
}
```

The response also sets a `token` cookie on the HTTP response.

## JWT Logic

- JWT payload:

```json
{
  "userId": "user-id",
  "phone": "9876543210"
}
```

- Token expiry: 30 minutes
- Token is signed before the response is returned
- The token is set in an HTTP-only cookie

## Cookie Setup

The controller sets the cookie with these options:

- `httpOnly: true`
- `sameSite: "strict"`
- `maxAge: 30 minutes`

This helps reduce client-side token exposure and cross-site cookie leakage.

## Security Notes

- The phone number is validated before any database work.
- The token is never returned in the JSON body.
- The token is stored in an HTTP-only cookie so browser JavaScript cannot read it.
- The route does not modify the OTP verification flow, so existing OTP APIs continue to work.
- The service uses `PATIENT` as the default role for new accounts.

## Files Modified

- `src/modules/auth/auth.service.ts`
- `src/modules/auth/auth.controller.ts`
- `src/modules/auth/auth.routes.ts`
- `copilot-docs/auth-step-3-complete-auth.md`