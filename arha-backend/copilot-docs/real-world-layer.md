# Real-World Layer

This layer adds operational intelligence and usability features that make the hospital backend safer for production use and easier for staff and patients to rely on.

## Patient Experience Improvements

- `GET /appointments/:id/status` gives patients a live view of status, queue position, estimated wait time, and delay flag.
- The `notifyUser(phone, message)` hook can alert patients when an appointment is confirmed, when a delay is detected, and when their turn is near.
- Response data is role-aware so patients only see their own data, while operational staff can see broader queue and summary information.

## Doctor Usability

- `GET /appointments/doctor-summary?doctorId=...` provides a compact workload view for a doctor’s day.
- Queue data is kept predictable by ordering active appointments and calculating queue position from current operational state.
- Safety checks prevent double booking, excessive hourly load, and oversized queues before confirmation is committed.

## Operational Insights

- `GET /reports/daily` aggregates appointment activity into daily totals for completed, cancelled, no-show, and average wait time metrics.
- Stuck-state monitoring is already present and can alert when `IN_PROGRESS` appointments exceed 1 hour or `ON_HOLD` appointments exceed 2 hours.
- Audit records are written for key workflows so actions like authentication and appointment transitions can be traced later.

## System Safety Rules

- OTP requests are limited by phone number to 5 requests per 10 minutes.
- Helmet and strict CORS are enabled so browser traffic is constrained to approved origins.
- Zod validation is used at the route layer for phone numbers, passwords, appointment inputs, and report queries.
- Prisma transactions protect critical transitions such as confirmation, queue changes, and patient creation from partial writes.
- Duplicate transitions are rejected so an appointment cannot be started, held, resumed, or completed twice in the same state.

## Validation Strategy

- Phone numbers must match the expected 10-digit format.
- Passwords must satisfy length and complexity requirements.
- Appointment inputs are validated before the controller executes business logic.
- Environment startup validation fails fast if `JWT_SECRET`, `NODE_ENV`, or `DATABASE_URL` are missing or invalid.
