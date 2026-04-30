# Notification Behavior by NODE_ENV

## Why NODE_ENV is used

`NODE_ENV` is a standard runtime variable in Node.js applications. Using it for notification behavior keeps environment decisions predictable and avoids introducing extra custom flags for the same concern.

## Development vs Production behavior

Notification logic is centralized in `src/services/notification.service.ts`:

- `development`: `notifyUser(phone, message)` logs to console using:
  - `[DEV SMS] <phone>: <message>`
- `production`: `notifyUser(phone, message)` routes through `sendSmsProvider(phone, message)`.

This keeps calling code simple and removes scattered environment condition checks.

## Plugging a real SMS provider later

`sendSmsProvider(phone, message)` is intentionally a placeholder.

To integrate a real provider later:

1. Add provider SDK and credentials.
2. Implement provider call inside `sendSmsProvider`.
3. Add retry and provider error mapping if needed.
4. Keep the public API unchanged:
   - `notifyUser(phone, message)`

Because all callers depend only on `notifyUser`, no appointment or auth modules need to change when real SMS is plugged in.
