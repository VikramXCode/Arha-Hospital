# Role-Based Auth

## Authentication vs Authorization

- Authentication checks identity: is the user logged in with a valid JWT?
- Authorization checks permission: does that authenticated user have the required role?

In this backend:

- `authMiddleware` performs authentication from HTTP-only cookie token.
- `authorizeRoles(...)` performs role-based authorization.

## How Roles Are Enforced

`authMiddleware`:

1. Reads token from `req.cookies.token`
2. Verifies JWT
3. Attaches `req.user = { userId, phone, role }`

`authorizeRoles(...roles)`:

1. Ensures `req.user` exists
2. Checks `req.user.role` against allowed roles
3. Returns `403 Forbidden` when role is not allowed

## Example Routes

```ts
router.post("/confirm", authMiddleware, authorizeRoles(Role.RECEPTIONIST), confirmAppointmentController);
router.post("/start", authMiddleware, authorizeRoles(Role.NURSE), startAppointmentController);
router.post("/complete", authMiddleware, authorizeRoles(Role.DOCTOR), completeAppointmentController);
```

## Error Cases

### 401 Unauthorized

- Token missing
- Token expired
- Invalid token
- Request user context missing before authorization

### 403 Forbidden

- User is authenticated but does not have required role

## Notes

- `req.user` remains intact and strongly typed through Express type augmentation.
- Roles are strict via shared `Role` enum.
- JWT middleware and role middleware are composable and reusable.

## Files Updated

- `src/middlewares/auth.middleware.ts`
- `src/middlewares/role.middleware.ts`
- `src/types/role.ts`
- `src/types/express/index.d.ts`
- `src/modules/appointment/appointment.controller.ts`
- `src/modules/appointment/appointment.routes.ts`
- `src/app.ts`
- `copilot-docs/role-based-auth.md`