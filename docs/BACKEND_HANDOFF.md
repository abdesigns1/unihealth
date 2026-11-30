# Backend handoff

The screenshots define the visible screens and labels. The supplied Postman collection provides endpoint names and some request examples, but no auth success responses or sample responses for most resources. The supplied host is reachable; its UniHealth routes are mounted under `/api/v1/`, which is now configured in the ignored local `.env`. The implementation distinguishes verified behavior from provisional assumptions.

## Current UI boundary

All records in `src/mocks/unihealth-demo.ts` are fictional. Without `UNIHEALTH_API_BASE_URL`, dashboards are public previews. With it, the dashboard layouts require an encrypted HTTP-only session cookie. Patient profile, medical records, vitals, and hospital visit reads call backend endpoints through authenticated Next.js handlers. Email registration, sign-in, and resend verification call the backend. Verify, forgot password, and reset password pages are retained as unavailable notices at the backend developer's direction. The public ID lookup remains a fictional preview.

Do not deploy real patient records into fixtures, public assets, logs, or analytics. Set `UNIHEALTH_SESSION_SECRET` to 32 random bytes encoded as base64. The backend must enforce record-level authorization on every request; a frontend route guard is insufficient.

## Collection ambiguities

- The collection leaves `{{base_url}}` and `{{baseUrl}}` undefined. Verified live prefix: `https://kenny-backend-qbmg.onrender.com/api/v1/`.
- The host root currently responds with “PropertyArk API is working just fine!” Confirm this is the intended UniHealth deployment before using production patient data.
- Personnel registration is marked `GET /auth/reg` despite a registration body. The frontend provisionally sends `POST /auth/reg`, as for patient registration.
- Login has no response example. The frontend expects a token and a `USER` or `MEDICAL_PERSONNEL` role. If the role is absent, it checks the authenticated patient and personnel profile endpoints and accepts a role only when exactly one succeeds. It fails closed otherwise.
- Live `POST /auth/verify`, `/auth/forgot-password`, and `/auth/reset-password` currently return `404`. Their pages are unavailable notices and the internal API handler does not forward these actions.
- “Update Patient Profile” is marked `GET /patients/profile` with a JSON body. The update method is unknown, so editing is not sent.
- `GET /medical-personnel/access` carries a JSON body in the collection, while `POST /medical-personnel/profile` is named “Access Patient Records.” The frontend now sends `POST /medical-personnel/profile` with `{patientId, accessCode}` and falls back to the previously used `POST /medical-personnel/access` only if the documented route is absent. Authorization denials do not trigger a retry. Confirm the request body and response schema with the backend.
- The deployed `GET /auth/google?role=USER` and `?role=MEDICAL_PERSONNEL` routes redirect to Google, but the redirect URI is `http://localhost:5000/api/v1/auth/google/callback` and the client ID is only eight characters long. The production OAuth configuration and frontend callback/token handoff are not ready. The Google button remains inactive.
- No access-grant creation, expiry, revocation, or consent endpoint is listed. The patient grant form and list are built but disabled until `UNIHEALTH_PATIENT_GRANTS_PATH` is confirmed and configured.
- The authenticated patient profile may include an existing `accessCode`. The dashboard now lets the patient reveal and copy that backend-provided code. It is not a newly issued scoped grant, and the collection does not document its expiry, rotation, facility binding, or revocation.

## Connected endpoints

| Screen or action          | Collection endpoint                                                     | Frontend status                                                                                                 |
| ------------------------- | ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Email registration        | `POST /auth/reg`                                                        | Patient and personnel forms submit collection fields; personnel method is assumed                               |
| Email sign-in             | `POST /auth/login`                                                      | Requires token and role in backend response                                                                     |
| Verification and recovery | `POST /auth/resend`                                                     | Resend is active; verify/forgot/reset are deferred                                                              |
| Patient profile           | `GET /patients/profile`                                                 | Authenticated read                                                                                              |
| Patient avatar            | `DELETE /patients/avatar`                                               | DELETE is documented; existing avatar display reads `GET /patients/profile`. Upload UI is removed.              |
| Medical records           | `GET/POST /patients/medical-records`                                    | Authenticated list and add                                                                                      |
| Vitals                    | `GET/POST /patients/vitals`                                             | Authenticated read and add form; POST field names inferred from returned readings, pending backend confirmation |
| Hospital visits           | `GET/POST /patients/hospital-visits`                                    | Authenticated list and add                                                                                      |
| Document upload           | `POST /patients/documents`                                              | Authenticated JPEG, PNG, or PDF upload up to 10 MB; recent file is shown locally                                |
| Document list             | `GET /patients/documents`                                               | Attempted after sign-in; endpoint and response schema are not documented                                        |
| Recent document removal   | `DELETE /patients/documents/{id}`                                       | Available after upload if the response supplies a document ID                                                   |
| Personnel profile         | `GET /medical-personnel/profile`                                        | Authenticated read-only page for personnel and facility details; response shape is not documented               |
| Personnel patient access  | `POST /medical-personnel/profile`                                       | Collection path; sends patient ID and access code; response schema needs confirmation                           |
| Personnel access logs     | `GET /medical-personnel/access-logs`                                    | Authenticated log view                                                                                          |
| Record removal            | `DELETE /patients/medical-records/{id}`, `DELETE /patients/vitals/{id}` | User confirms before sending                                                                                    |

The collection also lists delete/update operations for documents, medical records, and vitals. Several update examples contain only unrelated login credentials, so those UI actions remain disabled until payloads and response schemas are supplied. No endpoint is listed for document listing or facility directory. The UI immediately displays a temporary preview after upload and tries `GET /patients/documents` for saved documents. The deployed list returns metadata but no usable preview URL for the tested file, and `GET /patients/documents/{id}` did not return that file. The backend must provide an authorized download URL or endpoint for persistent previews.

Avatar upload requires the backend team to provide and deploy the actual method and path, multipart field name, accepted formats and size, and response shape. An attempted `POST /api/v1/patients/avatar` returned a signed-in route-not-found error, so the upload UI and proxy route were removed. The public Postman collection only lists `DELETE /patients/avatar` and includes an `avatar` property in `GET /patients/profile`. Neither establishes an upload contract.

Saved document preview requires an authenticated download endpoint (for example `GET /patients/documents/{id}/file`) or a short-lived signed HTTPS URL in each document list item. The current list item can be deleted, but the deployed response provides no usable file URL. The frontend does not guess a storage path or expose a public document URL.

The vital form submits `heartRate`, `bloodPressure`, `temperature`, `respiratoryRate`, `oxygenSaturation`, `bloodSugar`, `weight`, `height`, and optional `notes`. The collection's POST example has no body, so the backend developer should confirm these field names, types, and which fields are required before the form is considered production ready.

The public phone lookup screenshot shows an ID result. For a live service, require phone ownership verification before revealing an ID; a phone number alone must not disclose account existence or patient identity.

## Access code and consent

The patient selects a facility and explicitly agrees to the record scopes and expiry before a code is issued. The backend generates a random, single use, short lived code bound to that patient, facility, and scope. Store only a hash of the code, rate limit attempts, and prevent reuse. Hospital staff must have an authenticated, verified facility membership. Validate the code, role, facility, expiry, revocation, and requested scopes on every patient read. Record grant, use, and revocation events in an audit trail.

The proposed frontend grant contract uses a configurable backend path relative to `UNIHEALTH_API_BASE_URL` (`UNIHEALTH_PATIENT_GRANTS_PATH`, initially blank):

| Request              | Expected contract                                                                                                                                                                                                                                                                                                                                     |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET {path}`         | Return `data.grants` (or an array), each with `id`, `facilityId` or facility name, `scopes`, `status`, and `expiresAt`. Never include the access code in this list.                                                                                                                                                                                   |
| `POST {path}`        | Accept `{ facilityId, scopes, expiresInMinutes, consent: true }`. Scopes are `profile`, `medical_records`, `vitals`, `hospital_visits`, `documents`; durations are 15, 60, or 1440 minutes. Return the newly issued `accessCode` or `code` and a future `expiresAt`. The backend must derive the patient from the session and verify the facility ID. |
| `DELETE {path}/{id}` | Revoke a grant owned by the authenticated patient; reject a grant belonging to anyone else.                                                                                                                                                                                                                                                           |

The patient UI clears the displayed code on navigation and at expiry, and refuses to display a newly issued code without a valid backend expiry. The backend must enforce all consent, expiry, role, facility, and revocation checks; frontend validation is only for the form. Configure the path only after the backend developer confirms that the actual methods and body match this proposal.

The disconnected demo shows a facility selector but creates no code. Connected mode displays an existing code from `GET /patients/profile` when supplied, alongside the proposed grant form with submission disabled until the grant path is configured. The hospital demo search opens only a fictional static preview; connected mode requires a staff session plus patient ID and access code for the access request.

## Integration sequence

1. Supply a successful redacted login response and token format, and corrected Google OAuth settings and callback contract. Verification and recovery routes remain deferred at the backend developer's direction.
2. Confirm the provisional registration and personnel access methods, and test against a staging backend.
3. Confirm update/delete schemas, medical record provenance, and uploaded document listing/download rules.
4. Implement verified ID recovery, patient consent, code issuance, expiry, revocation, and facility access before enabling real patient lookup.
5. Add backend file type, size, malware, and access checks, plus signed downloads for documents.
6. Test denied access, expired/reused codes, wrong facility, revoked consent, and accidental disclosure in logs or analytics.

The design's hospital counts are unverified display values; replace them with approved figures or remove them before launch.
