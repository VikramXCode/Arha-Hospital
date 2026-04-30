# Auth Security Enhancements

## Problems Fixed

### OTP expiry handling

Before:
- OTP expiry checks were not enforced consistently across verification and signup.

After:
- OTP verification rejects expired OTPs with `OTP expired`.
- Signup rejects OTP records that are unverified or expired with `OTP not verified or expired`.

### Multiple OTP issue

Before:
- OTP lookups could use a generic fetch without explicitly guaranteeing latest-first in all paths.

After:
- Verification and signup both read only the latest OTP by:
`findFirst({ where: { phone }, orderBy: { createdAt: "desc" } })`.

### Login edge cases

Before:
- Users with `password = null` could hit a generic invalid-credentials path.

After:
- Login now returns `Please complete signup first` when password is null.
- `User not found` and `Invalid credentials` remain explicit for the right scenarios.

## Before vs After Behavior

Before:
- OTP state and expiry were not enforced uniformly at signup boundary.
- JWT payload did not include user role.
- Password-null accounts did not receive a precise login error.

After:
- OTP verification and signup both enforce expiry.
- Signup is blocked unless latest OTP is verified and still valid.
- JWT payload includes `userId`, `phone`, and `role`.
- Login handles password-null accounts safely and clearly.

## Security Improvements

- Latest-OTP-only verification prevents stale OTP misuse.
- Expiry checks in both verification and signup reduce replay window.
- OTP attempt limit remains enforced (max 5).
- Wrong OTP increments attempt count and blocks brute-force attempts.
- Passwords are hashed with bcrypt before storage.
- Sanitized user response never includes password.
- OTP records are deleted after successful signup.

## Why These Fixes Matter In Real-World Systems

- Users frequently request multiple OTPs; only latest OTP should be trusted.
- Expired OTP acceptance can lead to unauthorized signups.
- Distinct login errors for incomplete signup improve supportability and user guidance.
- Including role in JWT enables secure downstream authorization without extra DB fetches.
- Keeping password out of responses prevents accidental leakage through logs, proxies, or clients.

## Files Updated

- `src/modules/auth/auth.service.ts`
- `src/modules/auth/auth.controller.ts`
- `copilot-docs/auth-security-enhancements.md`