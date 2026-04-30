# Appointment System

## Full Flow Diagram

```mermaid
flowchart TD
  A[REQUESTED] -->|Receptionist confirms| B[CONFIRMED]
  B -->|Patient arrives| C[ARRIVED]
  C -->|Nurse starts| D[IN_PROGRESS]
  D -->|Doctor puts on hold| E[ON_HOLD]
  E -->|Patient returns and arrives again| C
  C -->|Nurse/Doctor resumes| D
  D -->|Doctor completes| F[COMPLETED]
  B -->|Admin flow outside this scope| G[CANCELLED]
  B -->|Admin flow outside this scope| H[REJECTED]
```

## Status Flow

- `REQUESTED`
- `CONFIRMED`
- `ARRIVED`
- `IN_PROGRESS`
- `ON_HOLD`
- `COMPLETED`
- `REJECTED`
- `CANCELLED`

Invalid transitions are blocked with `Invalid status transition`.

## Queue Priority

Queue endpoint: `GET /appointments/queue?doctorId=...&date=YYYY-MM-DD`

Selection rules:

- Include only `ARRIVED` appointments for the given doctor and date
- Exclude `ON_HOLD` appointments

Priority order:

1. `ON_TIME` (`isLate = false` and `isReturnPatient = false`)
2. `RETURN` (`isReturnPatient = true`)
3. `LATE` (`isLate = true`)

Within same priority, queue is sorted by `arrivalTime` ascending.

## Role Responsibilities

- Receptionist
  - `POST /appointments/:id/confirm`
- Nurse
  - `PATCH /appointments/:id/start`
- Doctor
  - `PATCH /appointments/:id/hold`
  - `PATCH /appointments/:id/report-ready`
  - `PATCH /appointments/:id/complete`
- Nurse or Doctor
  - `PATCH /appointments/:id/resume`

All endpoints are protected by JWT auth middleware.

## Endpoint Behavior

### Confirm

- Assigns `doctorId`
- Assigns `startTime`
- Sets status to `CONFIRMED`

### Arrive

- Sets `arrivalTime = now`
- Sets `isPresent = true`
- Sets status to `ARRIVED`
- Late check: if `arrivalTime > startTime + 15 minutes`, then `isLate = true`
- Return flow: if arriving from `ON_HOLD`, marks `isReturnPatient = true`

### Start

- Allowed only from `ARRIVED`
- Sets status to `IN_PROGRESS`

### Hold

- Allowed only from `IN_PROGRESS`
- Sets status to `ON_HOLD`
- Sets `isPresent = false`

### Report Ready

- Sets `isReportReady = true`

### Resume

- Allowed only when patient has returned (`status = ARRIVED` and `isReturnPatient = true`)
- Sets status to `IN_PROGRESS`

### Complete

- Allowed only from `IN_PROGRESS`
- Sets status to `COMPLETED`

## Edge Cases

- Late arrival
  - Auto-marked using start time + 15 minute threshold
- Return patient
  - Re-arrival from hold marks `isReturnPatient = true`
- Hold state
  - Excluded from queue until patient arrives again
- Invalid transition
  - Prevented at service layer for each workflow action

## Files Updated

- `src/modules/appointment/appointment.service.ts`
- `src/modules/appointment/appointment.controller.ts`
- `src/modules/appointment/appointment.routes.ts`
- `copilot-docs/appointment-system.md`