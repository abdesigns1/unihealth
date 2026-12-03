# Consultation integration

Sources: `Kenny-backend.postman_collection (1).json` supplied on 2 December 2026 and the backend source at commit `43fca77` used for read-only context. The collection has no saved response examples. The deployed backend may differ from that source commit.

## Implemented flows

| Role         | Flow                                        | Documented backend route                                                                                     |
| ------------ | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Patient      | Create and view medical records             | Existing `POST/GET /patients/medical-records`                                                                |
| Patient      | Review and approve a practitioner's request | `GET /patients/access-requests`, `PATCH /patients/access-requests/:id/approve`                               |
| Patient      | View a practitioner's slots by ID           | `GET /medical-personnel/:id/availability`                                                                    |
| Patient      | Request one of those slots                  | `POST /appointments` with `slotId` and `reason`                                                              |
| Both         | View appointments and history               | `GET /appointments`, `GET /appointments/:id`                                                                 |
| Practitioner | Publish and remove consultation times       | `POST/GET /availability`, `DELETE /availability/:slotId`                                                     |
| Practitioner | Accept, decline, or complete a booking      | `PATCH /appointments/:id/accept`, `/reject`, `/complete`                                                     |
| Both         | Cancel a booking                            | `PATCH /appointments/:id/cancel`                                                                             |
| Practitioner | Ask for record access                       | `POST/GET /medical-personnel/access-requests`                                                                |
| Patient      | Decline an access request                   | `PATCH /patients/access-requests/:id/reject`                                                                 |
| Both         | Join an accepted video consultation         | `POST /appointments/:id/video-token`; Agora Web SDK uses the returned `appId`, `channel`, `token`, and `uid` |
| Practitioner | Save a prescription                         | `POST /prescriptions/appointments/:id`                                                                       |

The UI calls same-origin `/api/care/*` routes. These check the signed session and role before forwarding the bearer token to the backend. The browser never receives the session bearer token. The call screen requests an Agora token when the user selects Join; the backend must verify appointment membership and meeting time before issuing it. Responses use `private, no-store`.

## Medical-record consent flow

1. Medical personnel sends `POST /medical-personnel/access-requests` with the patient's public ID and a reason.
2. The patient sees the request on the patient dashboard and can approve or decline it. The backend owns approval state and expiry; the frontend does not store its own approval flag.
3. The doctor may request the patient's medical records only after the patient grants access. A denied or expired grant should yield 403 from the medical-record access API.

## Appointment booking flow

1. The patient enters the practitioner's user ID. This flow does not read or require a medical-record access request.
2. The frontend calls the Postman URL `GET /medical-personnel/:id/availability` with the patient token and no body.
3. If that request returns available slots, the patient chooses one and sends its slot ID with a reason to `POST /appointments`. The practitioner can then accept or decline the booking.

The record-access 403 described above applies to a doctor's attempt to view patient records without consent. A 403 when the **patient** loads practitioner availability is a separate endpoint authorization issue. The inspected appointment handler does not check the medical-record grant.

## Confirmed backend behavior and blockers

1. **Practitioner ID:** the availability slot uses `medicalPersonnelId = user.id`. `GET /medical-personnel/profile` includes that ID and the medical personnel profile displays it. The patient needs this ID to use the Postman availability request.
2. **Postman availability request:** both “Get Availability by Id” and “PRACTITIONER SEARCH” specify the same URL, `GET {{base_url}}/medical-personnel/:id/availability`. The frontend sends no request body. The booking screen does not call a separate name or email directory endpoint.
3. **Availability blocker:** the backend source contains a handler for this request but does not mount it in the router at the inspected commit. The patient screenshot showed an access denial. To reproduce for the backend developer, use a patient bearer token and a known practitioner user ID with this exact Postman URL, then report the response status and body. Expected behavior is a list of future, unbooked slots.
4. **Slot locking:** the source atomically marks a slot booked during `POST /appointments`, before the practitioner accepts. This prevents duplicate requests for the same slot, but differs from the requested accept-time lock. Decline/cancel behavior should release the slot as implemented by the backend.
5. **Video:** the source mounts `POST /appointments/:id/video-token`, while the collection says PATCH. The frontend now uses POST. The source checks appointment membership, accepted status, and a window from 15 minutes before start to 30 minutes after end.
6. **Notifications:** the source persists appointment and access-request notifications and has a reminder job. The frontend currently polls appointments and offers browser notices while open; a notification retrieval or socket contract is needed for the full notification inbox.
7. **Approved record access:** the source grants access for 72 hours by default and supports revocation. `POST /medical-personnel/access` checks for an active grant, but a subsequent patient profile query still requires the access code. The backend needs to make that query honor the grant before an approved request alone can open records. The request list shows status, reason, and date without a credentials panel.

## Availability issue to share with the backend developer

- Request: `GET {{base_url}}/medical-personnel/:id/availability` with a patient bearer token and the user ID shown on the medical personnel profile. An approved record request is not a prerequisite for this test.
- Request body: none. The example email/password body in the Postman “PRACTITIONER SEARCH” entry is unrelated to this GET request.
- Expected: available slots with IDs that can be submitted as `{ "slotId": "...", "reason": "..." }` to `POST {{base_url}}/appointments`.
- If denied or missing: share the actual HTTP status and response body. The frontend does not bypass an access denial or invent slots.

Do not enter real patient data in test accounts until the backend's authorization and consent behavior have been verified end to end.
