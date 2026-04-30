# Debug Share Route

## Root Cause Of Issue

The `POST /patients/:patientId/share` endpoint can return `Cannot POST ...` when Express does not match the incoming request to a registered route.

The most common reasons are:

- the patient route file is not mounted in `app.ts`
- the route file is not exporting the router correctly
- the controller import is missing or broken, causing the route module not to load
- the request URL does not match the registered path

In this backend, the route chain is:

`app.use("/patients", patientRoutes)`

and inside the router:

`router.post("/:patientId/share", authMiddleware, shareAccessController)`

## What Was Missing

For debugging, the route and controller had no temporary logs, so it was hard to confirm whether:

- the patient routes were loaded
- the share handler was actually hit

Temporary logs were added to confirm both points during runtime.

## Files Updated

- `src/modules/patient/patient.routes.ts`
- `src/modules/patient/patient.controller.ts`
- `copilot-docs/debug-share-route.md`

## Correct Route Structure

```text
src/app.ts
  app.use("/patients", patientRoutes)

src/modules/patient/patient.routes.ts
  router.post("/:patientId/share", authMiddleware, shareAccessController)
```

## How Express Routing Works

Express matches requests in two stages:

1. The app mounts the router at a base path, such as `/patients`
2. The router matches the remaining path, such as `/:patientId/share`

If the base mount or route path does not match, Express returns `Cannot POST ...`

## Why `Cannot POST` Happens

This message is Express’s 404 response for a POST request that does not match any registered POST route.

Typical causes include:

- wrong URL
- missing route mount
- router file not loaded
- server not restarted after code changes

The temporary logs added in this fix help verify that the route file loads and the share controller executes.