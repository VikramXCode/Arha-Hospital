# Auth Middleware (JWT in HTTP-Only Cookies)

## How Middleware Works

The middleware reads JWT from cookies using:

`req.cookies.token`

Flow:

1. Read token from cookie
2. If token is missing, return `401 Unauthorized`
3. Verify token with `jsonwebtoken`
4. Extract payload fields: `userId`, `phone`, `role`
5. Attach payload to `req.user`
6. Call `next()` to continue

## How JWT Is Verified

The middleware uses:

- `jwt.verify(token, JWT_SECRET)`

If verification fails (invalid signature, malformed token, or expired token), middleware returns `401 Unauthorized`.

## How `req.user` Is Attached

After successful verification, middleware sets:

```ts
req.user = {
  userId: decoded.userId,
  phone: decoded.phone,
  role: decoded.role,
};
```

This lets downstream controllers access authenticated user context safely.

## Example Protected Route

App-level protection is applied as:

```ts
app.use("/patients", authMiddleware, patientRoutes);
app.use("/appointments", authMiddleware);
```

Any request under `/patients` or `/appointments` must include a valid cookie token.

## Error Scenarios

### Missing cookie token

Response:

```json
{
  "success": false,
  "message": "Unauthorized"
}
```

### Invalid or expired token

Response:

```json
{
  "success": false,
  "message": "Unauthorized"
}
```

## Files Updated

- `src/middlewares/auth.middleware.ts`
- `src/types/express/index.d.ts`
- `src/app.ts`
- `src/modules/patient/patient.routes.ts`
- `copilot-docs/auth-middleware.md`