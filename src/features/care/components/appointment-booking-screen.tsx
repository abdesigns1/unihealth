"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";

import {
  careRequest,
  CareRequestError,
  accessRequests,
  dateTime,
  slotIsOpen,
  slots,
  type AccessRequest,
  type Slot,
} from "../data";
import styles from "./care-screen.module.css";

function availabilityError(cause: unknown): string {
  if (cause instanceof CareRequestError && cause.status === 409)
    return "That consultation time was just booked by another patient. Please refresh the availability and choose another time.";
  if (cause instanceof CareRequestError && cause.status === 403)
    return "The backend denied availability lookup (HTTP 403). This patient already approved the record request; the backend must allow USER access to GET /medical-personnel/:id/availability.";
  return cause instanceof Error ? cause.message : "Unable to load appointment times.";
}

export function AppointmentBookingScreen() {
  const [approvedRequests, setApprovedRequests] = useState<AccessRequest[]>([]);
  const [searchedId, setSearchedId] = useState("");
  const [found, setFound] = useState<Slot[] | null>(null);
  const [chosen, setChosen] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    void careRequest("access-requests")
      .then((payload) => {
        if (!active) return;
        const requests = accessRequests(payload).filter(
          (request) =>
            request.status === "APPROVED" &&
            Boolean(request.practitionerId) &&
            (!request.expiresAt || new Date(request.expiresAt).getTime() > Date.now()),
        );
        setApprovedRequests(requests);
      })
      .catch((cause) => {
        if (active)
          setError(
            cause instanceof Error
              ? cause.message
              : "Unable to load approved practitioners.",
          );
      });
    return () => {
      active = false;
    };
  }, []);

  async function findApprovedSlots(request: AccessRequest) {
    setBusy(true);
    setError("");
    setNotice("");
    setFound(null);
    setChosen("");
    try {
      const result = await careRequest(
        "medical-personnel/" +
          encodeURIComponent(request.practitionerId) +
          "/availability",
      );
      setSearchedId(request.practitionerId);
      setFound(slots(result));
    } catch (cause) {
      setError(availabilityError(cause));
    } finally {
      setBusy(false);
    }
  }

  async function book(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await careRequest("appointments", "POST", {
        slotId: chosen,
        reason: reason.trim(),
      });
      setNotice("Appointment created successfully. You can view it in Appointments.");
      setFound((current) => current?.filter((slot) => slot.id !== chosen) ?? null);
      setChosen("");
      setReason("");
      try {
        const result = await careRequest(
          "medical-personnel/" + encodeURIComponent(searchedId) + "/availability",
        );
        setFound(slots(result));
      } catch {
        // Keep the locally updated times if refreshing them fails.
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to book this time.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={[styles.page, styles.stack].join(" ")}>
      <section className={styles.card}>
        <h2>Book an appointment</h2>
        <div className={styles.cardBody}>
          <p className={styles.intro}>
            A practitioner must request access to your records first. After you approve
            that request, choose the practitioner below to view their consultation
            times.
          </p>
          {approvedRequests.length > 0 ? (
            <div className={styles.list}>
              {approvedRequests.map((request) => (
                <div className={styles.item} key={request.id}>
                  <div className={styles.itemHead}>
                    <strong>
                      {request.practitionerName || "Medical practitioner"}
                    </strong>
                    <span className={styles.status}>APPROVED</span>
                  </div>
                  {request.hospitalName && <span>{request.hospitalName}</span>}
                  {request.expiresAt && (
                    <span className={styles.muted}>
                      Access expires {dateTime(request.expiresAt)}
                    </span>
                  )}
                  <button
                    className={styles.button}
                    disabled={busy}
                    onClick={() => void findApprovedSlots(request)}
                    type="button"
                  >
                    View available times
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className={styles.muted}>
              No approved practitioner requests are available yet. Open Access Requests
              to review a request from a medical practitioner.
            </p>
          )}
        </div>
      </section>

      {found && (
        <section className={styles.card}>
          <h2>Available times</h2>
          <div className={styles.cardBody}>
            {found.length === 0 ? (
              <p className={styles.muted}>
                No available times were returned for this practitioner.
              </p>
            ) : found.every((slot) => !slot.id) ? (
              <p className={styles.error} role="alert">
                Availability was returned, but the backend did not include slot IDs.
                Booking requires each slot to include an `id` or `slotId`.
              </p>
            ) : (
              <form className={styles.form} onSubmit={book}>
                <label className={styles.field}>
                  Consultation time
                  <select
                    onChange={(event) => setChosen(event.target.value)}
                    required
                    value={chosen}
                  >
                    <option value="">Choose an available time</option>
                    {found.map((slot) => (
                      <option
                        disabled={!slotIsOpen(slot)}
                        key={slot.id || slot.startTime + "-" + slot.endTime}
                        value={slot.id}
                      >
                        {dateTime(slot.startTime)} – {dateTime(slot.endTime)}
                        {!slotIsOpen(slot) ? " · Unavailable" : ""}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={styles.field}>
                  Reason for consultation
                  <textarea
                    maxLength={1000}
                    onChange={(event) => setReason(event.target.value)}
                    required
                    value={reason}
                  />
                </label>
                <button
                  className={styles.button}
                  disabled={busy || !chosen}
                  type="submit"
                >
                  Request booking
                </button>
              </form>
            )}
          </div>
        </section>
      )}
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className={styles.notice} role="status">
          {notice}{" "}
          <Link className={styles.link} href="/patient/appointments">
            View appointments
          </Link>
        </p>
      )}
    </div>
  );
}
