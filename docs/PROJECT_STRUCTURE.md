# UniHealth project structure

The app uses one Next.js App Router project for the public, patient, and hospital experiences. Route groups in parentheses organize code without changing the URL. The working home page is at `src/app/(public)/page.tsx` and still serves `/`.

```text
public/
  brand/                    Approved UniHealth logo and marks
  illustrations/            Public imagery and illustrations
src/
  app/
    (public)/               Home, hospitals directory, contact, ID lookup
    (auth)/                 Patient and medical-personnel sign-in/sign-up
    (patient)/patient/      Patient profile, records, history, visits, sharing
    (hospital)/hospital/    Facility onboarding, patient search and view
    globals.css             Global styles and design tokens
    layout.tsx              Root document layout
  components/
    ui/                     Installed shadcn/ui primitives
    brand/                  UniHealth-specific visual components
    layouts/                Headers, navigation and dashboard shells
    feedback/               Loading, empty, error and dialog states
  features/
    auth/                   Authentication UI and validation
    public-site/            Directory, contact and ID lookup UI
    patient-profile/        Personal and health details
    medical-records/        Results and provenance display
    health-history/         Conditions and history display
    visits/                 Hospitals visited
    documents/              Private document UI
    consent/                Facility choice and access-code UI
    facilities/             Registration and authorized patient access UI
  lib/
    server/                 Future server-only API, session and access checks
    format/                 Dates, values and units
    utils.ts                Shared pure helpers
  providers/                Narrow client-side providers as needed
  styles/                   Additional design tokens if needed
  types/                    Cross-feature types
  mocks/                    Synthetic development fixtures only
tests/
  e2e/                     Patient and facility journeys
  contracts/               API contracts and denial cases
  accessibility/           Keyboard, screen-reader and layout checks
```

Folders for unfinished screens contain `.gitkeep` so the structure is tracked without adding visible placeholder pages. Add a `page.tsx` only when that screen is implemented. This avoids publishing unfinished patient or hospital routes.

## Ownership rules

- Keep route files in `src/app` small: compose features and handle route-level loading or errors there.
- Keep reusable product behavior in `src/features`; keep generic primitives in `src/components/ui`.
- Keep backend calls and access checks in `src/lib/server`, and repeat authorization at the backend for every sensitive request. A route folder or hidden button is not an access control.
- Store only approved public assets under `public/`. Never place uploaded medical documents there.
- Use fictional records in `src/mocks` until the backend is ready.

For the detailed target tree and rationale, see the UniHealth Project Structure document prepared during planning.
