# Realtime Queue with Socket.IO

## Why Realtime Is Needed

Queue order can change frequently when appointments are confirmed, patients arrive, consultations start, go on hold, resume, or complete. Without realtime updates, dashboards can show stale queue positions and operators may call the wrong patient.

Socket.IO solves this by pushing queue updates to connected clients immediately after each state change.

## How Socket.IO Works In This Backend

1. HTTP server is created from Express app.
2. Socket.IO server is attached to the HTTP server.
3. On connection, socket ID is logged.
4. Client joins a doctor-specific room using `queue:join` and `doctorId`.
5. Backend emits queue events into the doctor room only.

## Event Flow

State changes that trigger realtime emits:

- confirm
- arrive
- start
- hold
- resume
- complete

For each of these:

1. Existing appointment service updates status/state.
2. Backend computes queue using existing queue logic (`getQueueService`).
3. Backend emits `queue:update` to `doctorId` room.

Optional enhancement:

- On `start`, backend also emits `queue:next` with the next appointment in queue.

## Events and Payloads

### Event: `queue:update`

Payload:

```json
{
  "doctorId": "doctor-uuid",
  "queue": [
    {
      "appointmentId": "appointment-uuid",
      "patientId": "patient-uuid",
      "startTime": "2026-04-24T10:00:00.000Z",
      "arrivalTime": "2026-04-24T10:05:00.000Z",
      "isLate": false,
      "isReturnPatient": false,
      "priority": "ON_TIME"
    }
  ]
}
```

### Event: `queue:next`

Payload:

```json
{
  "doctorId": "doctor-uuid",
  "next": {
    "appointmentId": "appointment-uuid",
    "patientId": "patient-uuid",
    "startTime": "2026-04-24T10:30:00.000Z",
    "arrivalTime": "2026-04-24T10:20:00.000Z",
    "isLate": false,
    "isReturnPatient": true,
    "priority": "RETURN"
  }
}
```

If queue is empty, `next` is `null`.

## Integration Steps

1. Install Socket.IO package.
2. Add socket singleton initializer in server layer.
3. Convert `server.ts` to create HTTP server and initialize Socket.IO.
4. Add room join event handler (`queue:join`).
5. Create `emitQueueUpdate(doctorId, date)` helper using existing queue service.
6. Trigger emits after confirm/arrive/start/hold/resume/complete.
7. Add optional `queue:next` emit on start.

## Files Updated

- `src/lib/socket.ts`
- `src/server.ts`
- `src/modules/appointment/appointment.socket.ts`
- `src/modules/appointment/appointment.controller.ts`
- `copilot-docs/realtime-queue.md`