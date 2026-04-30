# Deployment Readiness Guide

## Environment Setup

Required environment variables:

- `NODE_ENV` (`development` | `test` | `production`)
- `PORT`
- `DATABASE_URL`
- `JWT_SECRET` (minimum 32 characters)
- `CORS_ORIGINS`
- `GLOBAL_RATE_LIMIT_WINDOW_MS`
- `GLOBAL_RATE_LIMIT_MAX`
- `SMS_PROVIDER` (`twilio`)
- `TWILIO_ACCOUNT_SID` (required in production)
- `TWILIO_AUTH_TOKEN` (required in production)
- `TWILIO_FROM_NUMBER` (required in production)

Behavior by environment:

- `development`: notification calls use logger/console fallback and do not send real SMS.
- `production`: notification calls send real SMS through Twilio.

## SMS Integration

Notification flow now uses `notifyUser(phone, message)` with environment switching:

- In non-production, messages are logged for safe local testing.
- In production, Twilio API is used for delivery.
- Failures are logged and return `false` without crashing request flows.

Events that trigger notifications include appointment confirmation, delays, and near-turn queue alerts.

## Logging System

Structured logging is implemented with `pino`.

Logged categories:

- Global errors and stack traces in `globalErrorHandler`
- Auth lifecycle events (`OTP generated`, `OTP verified`, `signup`, `login`)
- Appointment transitions (`confirm`, `start`, `hold`, `resume`, `complete`, `priority override`)
- Process-level failures (`uncaughtException`, `unhandledRejection`)

## Health Check

`GET /health`

Response shape:

```json
{
  "status": "ok",
  "uptime": 1234,
  "database": "connected"
}
```

- Uses lightweight DB probe (`SELECT 1`) to validate database connectivity.
- Returns `503` when DB is disconnected.

## Deployment Steps

1. Install dependencies.

```bash
npm install
```

2. Build TypeScript output.

```bash
npm run build
```

3. Start production process.

```bash
NODE_ENV=production npm start
```

4. Optional verification.

```bash
npm run typecheck
curl http://localhost:3000/health
```

## Production Safety Defaults

- Global request rate limiter enabled for all routes.
- OTP route-specific limiter remains active.
- Helmet and strict CORS are enabled.
- Global error middleware hides raw error details from clients while preserving stack traces in logs.
