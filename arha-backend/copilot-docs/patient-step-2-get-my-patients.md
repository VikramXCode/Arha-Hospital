# Patient Step 2: Get My Patients

## Purpose of API

The `GET /patients/my` endpoint returns all non-deleted patients linked to the currently authenticated user. It is used to show the user the patient profiles they are allowed to access.

This API is protected by the auth middleware and reads the user identity from `req.user`.

## Response Structure

The API returns a list of linked patients in this format:

```json
{
  "success": true,
  "data": [
    {
      "patientId": "uuid-value",
      "patientCode": "ARHA-0001",
      "name": "Rahul",
      "role": "OWNER",
      "relation": "SELF",
      "isOwner": true,
      "isSelf": true
    }
  ]
}
```

## Meaning of `isSelf` and `isOwner`

### `isOwner`

- `true` when the logged-in user is the owner of that patient mapping
- derived from `role === "OWNER"`

### `isSelf`

- `true` when the relation is `SELF`
- means the patient is the user’s own profile

## Sorting Logic

The response is sorted so that the SELF patient appears first.

If multiple linked patients exist:

1. `SELF` patient first
2. Other patients after that

This makes it easier for the frontend to select the user’s own profile by default.

## Example Response

```json
{
  "success": true,
  "data": [
    {
      "patientId": "11111111-1111-1111-1111-111111111111",
      "patientCode": "ARHA-0001",
      "name": "Vikram",
      "role": "OWNER",
      "relation": "SELF",
      "isOwner": true,
      "isSelf": true
    },
    {
      "patientId": "22222222-2222-2222-2222-222222222222",
      "patientCode": "ARHA-0002",
      "name": "Anita",
      "role": "OWNER",
      "relation": "MOTHER",
      "isOwner": true,
      "isSelf": false
    }
  ]
}
```

## Notes

- Deleted patients are excluded from the response.
- Only patients linked through `UserPatient` are returned.
- The route must remain protected with auth middleware.

## Files Modified

- `src/modules/patient/patient.service.ts`
- `src/modules/patient/patient.controller.ts`
- `src/modules/patient/patient.routes.ts`
- `copilot-docs/patient-step-2-get-my-patients.md`