# UniHealth frontend

Next.js App Router frontend for UniHealth, built from the supplied screen designs. Public pages, patient dashboard, and hospital preview share a design system. The deployed API is reachable at `https://kenny-backend-qbmg.onrender.com/api/v1/`. Some auth routes and the Google callback still need backend fixes; see the handoff document.

## Start locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

For a fresh checkout, copy `.env.example` to `.env.local`, set the HTTPS backend base URL ending in `/api/v1/`, and generate a session secret with `openssl rand -base64 32`. With a backend URL set, patient and hospital routes require a signed-in session. Without it, they show fictional previews. Never add real medical data to `src/mocks`.

## Screens

| Route                         | Screen                                              |
| ----------------------------- | --------------------------------------------------- |
| `/`                           | Home and phone ID lookup preview                    |
| `/hospitals`                  | Hospital directory                                  |
| `/contact`                    | Contact form preview                                |
| `/sign-in?role=patient`       | Patient sign-in UI                                  |
| `/sign-in?role=personnel`     | Medical personnel sign-in UI                        |
| `/sign-up?role=patient`       | Patient personal data form                          |
| `/sign-up?role=personnel`     | Hospital registration form                          |
| `/verify-account`             | Deferred until backend route is ready               |
| `/resend-verification`        | Resend verification email                           |
| `/forgot-password`            | Deferred until backend route is ready               |
| `/reset-password`             | Deferred until backend route is ready               |
| `/patient`                    | Patient profile, health details, document upload UI |
| `/patient/medical-records`    | Medical records                                     |
| `/patient/vital-history`      | Vital history                                       |
| `/patient/hospitals-visited`  | Hospitals visited                                   |
| `/patient/share`              | Facility selection and access code UI               |
| `/hospital`                   | Hospital patient ID search                          |
| `/hospital/profile`           | Medical personnel and hospital profile              |
| `/hospital/access-logs`       | Medical personnel patient access history            |
| `/hospital/patients/UH570115` | Fictional patient preview                           |

Without a backend URL, use ID `UH570115` in the hospital search and phone `07000000000` in the homepage lookup to explore fictional previews. These routes do **not** grant access to actual records. With a backend URL, email registration and login submit to the backend, and patient reads require an authenticated session. Google sign-in and access-code creation remain unavailable; the deployed Google route currently points its callback to `localhost:5000`.

## Checks

```bash
npm run format:check
npm run lint
npx next typegen
npx tsc --noEmit
npm run build
```

See [project structure](docs/PROJECT_STRUCTURE.md) and [backend handoff](docs/BACKEND_HANDOFF.md) for code ownership and integration requirements.
