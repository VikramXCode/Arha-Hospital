# Fixing `req.user` TypeScript Errors

## Why This Error Happens

Express ships with a built-in `Request` type, but it does not know about custom properties added by application middleware. When code tries to use `req.user.userId`, TypeScript complains because `user` is not part of the default Express request definition.

This is a type-level issue, not a runtime issue. The middleware can attach the property successfully, but TypeScript still needs to be told that the property exists.

## How Express Types Were Extended

The project extends the global Express namespace and adds a custom `user` field to the `Request` interface. That lets every controller access `req.user` safely without using `any`.

## Declaration File

```ts
import { Request } from "express";

declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        phone: string;
      };
    }
  }
}

export {};
```

## How Middleware Attaches `req.user`

The authentication middleware verifies the JWT and then assigns the decoded values onto the request object:

```ts
req.user = {
  userId: decoded.userId,
  phone: decoded.phone,
};
```

After that, controllers can read values like `req.user?.userId`.

## Why This Is Required for TypeScript

- TypeScript only allows properties that are declared in the type system.
- Runtime assignment alone is not enough for compile-time safety.
- Extending `Request` keeps controller code clean and avoids unsafe casts.
- This preserves strict typing while still supporting middleware-added fields.

## Files Modified

- `tsconfig.json`
- `src/types/express.d.ts`
- `src/middleware/auth.middleware.ts`
- `copilot-docs/types-step-req-user-fix.md`