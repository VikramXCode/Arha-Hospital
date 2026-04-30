# Patient Step 1: Create Patient with SELF Logic

## Overview

This change adds a protected `POST /patients` API that creates a patient and automatically applies the correct ownership and relation logic based on how many patients the current user already has.

The key rule is that `SELF` is never accepted from the request body. Only the backend assigns `SELF` when the user creates their first patient profile.

## SELF Logic Explained

### First Patient

When the authenticated user has no existing `UserPatient` mappings:

- The backend automatically sets `relation = SELF`
- Any `relation` value in the request is ignored
- The created mapping uses `role = OWNER`

### Second and Later Patients

When the authenticated user already has one or more `UserPatient` mappings:

- The request must provide `relation`
- `relation` cannot be `SELF`
- If `relation` is missing, the API returns an error

This ensures that `SELF` stays reserved for the user’s own profile and is never controlled by the client.

## First vs Second Patient Behavior

### First patient

Example:

```json
{
  "name": "Vikram",
  "dob": "1990-01-01",
  "gender": "Male",
  "relation": "FATHER"
}
```

Result:

- `relation` is ignored
- Backend stores `SELF`

### Second patient

Example:

```json
{
  "name": "Anita",
  "dob": "1995-05-10",
  "gender": "Female",
  "relation": "MOTHER"
}
```

Result:

- Backend uses the provided relation
- `SELF` is rejected if submitted

## API Request / Response

### Endpoint

`POST /patients`

### Request Example

```json
{
  "name": "Rahul",
  "dob": "1992-03-20",
  "gender": "Male",
  "relation": "BROTHER"
}
```

### Success Response

```json
{
  "success": true,
  "data": {
    "patientId": "uuid-value",
    "patientCode": "ARHA-0001",
    "name": "Rahul",
    "relation": "BROTHER"
  }
}
```

## Validation Rules

- `name` is required
- `dob` is optional
- `gender` is optional
- `relation` is optional only for the first patient
- `SELF` must never come from the request body
- The route is protected and requires authentication

## Example Scenarios

### Scenario 1: First patient creation

- User has no linked patients
- Request includes any relation value or omits it
- Backend assigns `SELF`

### Scenario 2: Adding a family member

- User already has one or more linked patients
- Request must include a relation like `FATHER`, `MOTHER`, `SIBLING`, `SPOUSE`, `CHILD`, or `OTHER`
- `SELF` is rejected

### Scenario 3: Missing relation on second patient

- User already has linked patients
- Request does not include `relation`
- API returns an error

## Files Modified

- `src/app.ts`
- `src/middleware/auth.middleware.ts`
- `src/types/express/index.d.ts`
- `src/modules/patient/patient.controller.ts`
- `src/modules/patient/patient.service.ts`
- `src/modules/patient/patient.routes.ts`
- `copilot-docs/patient-step-1-create-patient.md`