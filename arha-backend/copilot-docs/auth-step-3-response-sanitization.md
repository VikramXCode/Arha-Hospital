# Auth Step 3 Response Sanitization

## Why Password Should Not Be Exposed

Passwords must never be returned in API responses because they are highly sensitive authentication secrets. Even if a password is hashed in the database, exposing it in a response increases the risk of accidental logging, browser caching, client-side misuse, and unnecessary attack surface. The auth response should only contain the data required by the client.

## Before vs After

### Before

The `complete-auth` flow returned the full Prisma user object from the service. That could include internal and sensitive fields such as `password` and other model properties that the client does not need.

### After

The service now returns only a sanitized user object with these allowed fields:

```json
{
  "id": "user-id",
  "name": "User Name",
  "phone": "9876543210",
  "role": "PATIENT",
  "createdAt": "2026-04-24T12:00:00.000Z",
  "updatedAt": "2026-04-24T12:00:00.000Z"
}
```

The controller continues to return:

```json
{
  "success": true,
  "user": {
    "id": "user-id",
    "name": "User Name",
    "phone": "9876543210",
    "role": "PATIENT",
    "createdAt": "2026-04-24T12:00:00.000Z",
    "updatedAt": "2026-04-24T12:00:00.000Z"
  }
}
```

## Security Reasoning

- Sensitive fields should stay server-side only.
- The client only needs identity and profile metadata after authentication.
- Returning a reduced object prevents accidental exposure of credentials and internal model structure.
- The JWT remains in an HTTP-only cookie, so the API response body stays minimal.

## Fields Allowed in Response

Only these fields are allowed in the `complete-auth` response:

- `id`
- `name`
- `phone`
- `role`
- `createdAt`
- `updatedAt`

## Files Modified

- `src/modules/auth/auth.service.ts`
- `src/modules/auth/auth.controller.ts`
- `copilot-docs/auth-step-3-response-sanitization.md`