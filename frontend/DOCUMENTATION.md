# Arha Patient Frontend — Documentation

Summary
- Project: `frontend` — Vite + React + TypeScript + Tailwind frontend for patient module.
- Base URL (backend): `http://localhost:3000` (uses HTTP-only cookie auth).
- Axios is configured with `withCredentials: true` and global error handlers.

What I implemented
- Project scaffold with Vite, TypeScript and Tailwind.
- Axios instance: `src/services/api.ts` with interceptors for 401/403/400 handling.
- Auth services: `src/services/auth.ts` (wrappers: `checkPhone`, `login`, `sendOtp`, `verifyOtp`, `signup`).
- Appointment services: `src/services/appointments.ts` (`getAppointments`, `getAppointmentStatus`, `createAppointment`).
- Auth context: `src/context/AuthContext.tsx` with `useAuth()` hook (stores `user`, provides `login`, `logout`, `sendOtp`, etc.).
- Routing: `src/routes/AppRouter.tsx` with public routes (`/`, `/login`, `/signup`) and protected `/patient/*` routes. `ProtectedRoute` lives in `src/components/ProtectedRoute.tsx`.
- Pages: Landing, Login (multi-step), Signup (OTP), Patient pages: Home, Appointments, Book, Reports, Prescription.
- UI primitives: `src/components/Input.tsx`, `Button.tsx`, `Card.tsx`.
- Tailwind setup: `tailwind.config.cjs`, `postcss.config.cjs`, and `src/main.css`.
- README: quick start in `frontend/README.md`.

Key files
- `src/main.tsx` — app bootstrap, wraps Router with `AuthProvider`.
- `src/services/api.ts` — axios instance: baseURL `http://localhost:3000`, `withCredentials: true`.
- `src/context/AuthContext.tsx` — central auth state and helpers.
- `src/routes/AppRouter.tsx` — routes and protected-scope composition.

Auth flow implemented
1. User enters phone → `POST /auth/check-phone` via `checkPhone()`
2. If existing user: show password UI → `POST /auth/login`
3. If new user: send OTP → `POST /auth/send-otp` then verify via `POST /auth/verify-otp` and `POST /auth/signup` to finish

APIs used
- `/auth/check-phone` — check if phone exists
- `/auth/login` — password login
- `/auth/send-otp` — send OTP
- `/auth/verify-otp` — verify OTP
- `/auth/signup` — create new user
- `/appointments` (GET/POST) and `/appointments/:id/status` (GET)

How errors are handled
- 401: interceptor redirects to `/login`.
- 403: shows an `alert('Access denied')` (placeholder — you can replace with in-app UI).
- 400: shows alert with `data.message` if available.

Run locally
1. cd frontend
2. npm install
3. npm run dev

If you see an error about `@vitejs/plugin-react` missing, run `npm install` (it is now added to `devDependencies`).

Recent fixes applied (April 28, 2026)
- Fixed OTP validation failure in login flow:
	- Root cause: frontend sent `{ code }` to `/auth/verify-otp`.
	- Backend expects `{ otp }` and validates `otp` as a 6-digit string.
	- Updated `src/services/auth.ts` to send `{ otp }`.
- Added client-side sanitization to match backend schema:
	- Phone now normalized to exactly numeric digits and trimmed to 10 digits.
	- OTP now normalized to numeric digits and trimmed to 6 digits.
	- Applied in `src/services/auth.ts` and `src/pages/Login.tsx`.
- Removed favicon 404 warning:
	- Added icon link in `index.html`.
	- Added `public/favicon.svg`.

Verification performed
- `npm run build` succeeds.
- `npm run dev` starts successfully.
- If port `5173` is already occupied, Vite auto-switches to next port (for example `5174`).

Signup flow fix (April 28, 2026 — updated)
- Issue: After OTP verification, user was returned to login instead of completing signup.
- Root cause: `/auth/verify-otp` only verifies the OTP but doesn't authenticate the user or return session.
- Solution: 
  1. After OTP verification succeeds, frontend now shows a form asking for name + password.
  2. User enters name and password, then signup is completed via `POST /auth/signup`.
  3. After signup, frontend automatically calls `POST /auth/login` to obtain auth token/session.
  4. Upon successful login, user is redirected to `/patient/home`.
- Updated files:
  - `src/pages/Login.tsx` — added `signup_name_password` step.
  - `src/services/auth.ts` — signup now includes password.
  - `src/context/AuthContext.tsx` — signup handler includes auto-login after signup.

Full auth flow (current implementation — updated April 28)
**Login page** (`/login`):
1. User enters phone → `POST /auth/check-phone`
2. If phone exists: show password form → `POST /auth/login` → set token cookie → redirect `/patient/home`
3. If phone doesn't exist: show "User not found" message + "Create Account" link → redirect to `/signup`

**Signup page** (`/signup`):
1. User enters phone → `POST /auth/check-phone` (if already exists, redirect to login)
2. Send OTP → `POST /auth/send-otp` → show OTP input
3. User enters OTP → `POST /auth/verify-otp` → show details form (name + password)
4. User enters name + password → `POST /auth/signup` → `POST /auth/login` → set token cookie → redirect `/patient/home`

Notes & next steps
- UI is mobile-first and minimal to match provided design assets; polish (fonts, spacing, icons) can be applied next.
- If backend endpoint names differ, I can update `src/services/*.ts` quickly.
- Consider adding a `/me` endpoint call in `AuthContext` to restore session on refresh.

Files added/modified
- Many files under `frontend/src/*` (pages, components, context, services, routes).

If you want, I will now install dependencies and start the dev server to verify it loads.
