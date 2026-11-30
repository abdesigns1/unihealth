# UniHealth project structure

Route groups organize the App Router without changing URLs. A route file composes a screen; reusable layout and behavior live in components and features.

```text
public/
  brand/                     Approved UniHealth logo
  illustrations/             Login artwork
src/
  app/
    (public)/                Home, hospitals, contact
    (auth)/                  Sign-in and role-aware sign-up
    (patient)/patient/       Profile, records, vitals, visits, sharing
    (hospital)/hospital/     Facility search, registration redirect, patient preview
    globals.css              Fonts and shared design tokens
    layout.tsx               Root document layout
  components/
    brand/                   Logo component
    feedback/                Demo action feedback
    layouts/                 Dashboard shell and panel
    ui/                      Installed shadcn primitives
  features/
    auth/                    Role selector and sign-in UI
    consent/                 Facility choice and access-code screen
    facilities/              Hospital search, registration, patient preview
    patient-profile/         Profile, personal data, records and history UI
    public-site/             Site header, backdrop, lookup, contact UI
  mocks/                     Fictional fixture data, isolated from routes
  lib/                       Shared utilities and future API adapters
  types/                     Future shared API and domain types
docs/
  BACKEND_HANDOFF.md         API and authorization handoff
  PROJECT_STRUCTURE.md      This guide
```

The locally bundled Montserrat variable font, colors, and common tokens are in `src/app/globals.css`. CSS Modules keep each screen's layout scoped. The same `DashboardShell` and `DashboardPanel` are used across patient views, so header, sidebar, and panel changes stay consistent.

Keep private medical documents out of `public/`. Replace fixture imports with a typed data layer when endpoints are available. The server must check access independently for every request; a protected route or hidden control in this frontend is insufficient.
