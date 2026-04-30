# Patient Step 3: Share Access

## Owner vs Guardian Roles

### OWNER

- The user who created or owns the patient mapping
- Only an OWNER can share access with another user
- The OWNER can manage who gets access to that patient

### GUARDIAN

- A user who has been granted access to the patient
- Guardians can access the patient through the shared mapping
- Guardians are not allowed to re-share unless they also have an OWNER mapping for that patient

## Share Flow Explanation

1. The authenticated user calls `POST /patients/:patientId/share`.
2. The backend checks that the caller is the OWNER for that patient.
3. The backend finds the target user by phone.
4. The backend blocks self-sharing.
5. The backend checks whether the target user already has access.
6. If all checks pass, a new `UserPatient` record is created with `role = GUARDIAN`.

## Validation Rules

- `phone` is required in the request body
- `patientId` is required in the route params
- Only an OWNER can share access
- A user cannot share access with themselves
- Duplicate access is not allowed

## Example Scenario

An owner wants to give access to another family member:

```json
{
  "phone": "9876543210"
}
```

If the user exists and does not already have access, the API returns:

```json
{
  "success": true,
  "message": "Access shared successfully"
}
```

## Error Cases

- `Only owner can share access` - the logged-in user is not the OWNER for that patient
- `User not found` - no user exists for the given phone number
- `Cannot share access with yourself` - the target phone belongs to the current user
- `User already has access` - the target user already has a mapping for the patient

## Notes

- The route is protected with auth middleware
- The service checks ownership before any sharing happens
- Duplicate shares are prevented at the application layer
- The Prisma schema stores `relation` as a required field, so the shared mapping uses the existing schema-compatible value

## Files Modified

- `src/modules/patient/patient.service.ts`
- `src/modules/patient/patient.controller.ts`
- `src/modules/patient/patient.routes.ts`
- `copilot-docs/patient-step-3-share-access.md`