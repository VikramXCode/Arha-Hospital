# Smart Queue Enhancements

## Overview

The queue system now supports manual reprioritization, delay visibility, no-show handling, and proactive realtime alerts while keeping the original queue workflow intact.

## Override Logic

New appointment fields:

- `priorityOverride: number | null`
- `isNoShow: boolean`

Behavior:

- Default `priorityOverride` is `null`
- When set, lower number means higher priority
- `null` resets to automatic queue order

API:

`PATCH /appointments/:id/priority`

Body:

```json
{
  "priority": 1
}
```

Or reset:

```json
{
  "priority": null
}
```

Role rule:

- Only `RECEPTIONIST` or `NURSE`

## Queue Ordering

Sort order is now:

1. `priorityOverride` ascending (if set)
2. `ON_TIME`
3. `RETURN`
4. `LATE`
5. Arrival time ascending (within same bucket)

## Delay Detection

Computed values in queue response:

- `delayMinutes = now - startTime` (clamped to minimum 0)
- `isDelayed = delayMinutes > 10`

## Queue Response Enhancement

Queue items now include:

- `appointmentId`
- `priority`
- `isDelayed`
- `delayMinutes`
- `estimatedWaitTime`

`estimatedWaitTime` is calculated as:

- number of patients ahead × 10 minutes

## Realtime Alerts

New event:

- `queue:alert`

Payload shape:

```json
{
  "type": "DELAY",
  "message": "Doctor running late",
  "doctorId": "doctor-uuid"
}
```

Triggers:

- `DELAY`: at least one delayed patient in queue
- `LONG_QUEUE`: queue length greater than 5

## No-Show Handling

Rule:

- If a confirmed patient has not arrived after 30 minutes from start time, mark `isNoShow = true`

Effect:

- No-show appointments are excluded from queue

## Real-World Scenarios Handled

- Reception desk can fast-track urgent walk-ins with manual override.
- Nurse can reorder queue quickly when doctor requests priority change.
- Front desk gets warning when doctor schedule starts slipping.
- High load situations trigger long-queue alerts for proactive staffing.
- Patients who do not arrive in time are automatically treated as no-show and removed from active queue.

## Files Updated

- `prisma/schema.prisma`
- `src/modules/appointment/appointment.service.ts`
- `src/modules/appointment/appointment.controller.ts`
- `src/modules/appointment/appointment.routes.ts`
- `src/modules/appointment/appointment.socket.ts`
- `copilot-docs/smart-queue.md`