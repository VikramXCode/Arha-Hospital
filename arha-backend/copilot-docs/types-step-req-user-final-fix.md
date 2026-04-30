# Final Fix for `req.user` TypeScript Recognition

## Why the Previous Fix Failed

The earlier solution used a broader augmentation style and a different declaration file layout. In this codebase, TypeScript was not consistently picking it up the way we wanted during `ts-node` startup, and the project needed a cleaner, package-style type root under `src/types/express/index.d.ts`.

The issue was not with the controller code. The controller line `req.user?.userId` is valid only after TypeScript knows that `Request` has a `user` property.

## `declare global` vs `declare module`

### `declare global`

- Extends the global namespace
- Useful when you want to add types to globally available interfaces
- Can work, but can be less direct when augmenting imported modules

### `declare module`

- Augments a specific module by name
- In this case, it directly extends `express`
- This is the final working approach for `Request` in this backend

## Final Working Solution

The project now uses this exact declaration file:

```ts
import "express";

declare module "express" {
  export interface Request {
    user?: {
      userId: string;
      phone: string;
    };
  }
}
```

This file lives at:

`src/types/express/index.d.ts`

## Folder Structure

```text
src/
  types/
    express/
      index.d.ts
```

## Why TypeScript Needs Restart

TypeScript language services and `ts-node` can cache project structure. After changing declaration files or `tsconfig.json`, the editor and runtime may need a restart so the new augmentation is loaded.

That is why, after this change, TypeScript should be restarted in VS Code and the dev server should be restarted as well.

## How This Fix Works

- `tsconfig.json` includes `src`
- `typeRoots` points to `./node_modules/@types` and `./src/types`
- TypeScript loads `src/types/express/index.d.ts`
- The Express `Request` type now includes `user`
- Controllers can safely use `req.user?.userId` without `any`

## Files Modified

- `tsconfig.json`
- `src/types/express/index.d.ts`
- `copilot-docs/types-step-req-user-final-fix.md`