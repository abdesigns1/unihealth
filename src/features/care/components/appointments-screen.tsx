"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

import { appointments, careRequest, dateTime, type Appointment } from "../data";
import styles from "./care-screen.module.css";

export function AppointmentsScreen({ role }: { role: "patient" | "practitioner" }) {
  const [items, setItems] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    try {
      setItems(appointments(await careRequest("appointments")));
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load appointments.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const initial = window.setTimeout(() => void load(), 0);
    const timer = window.setInterval(() => void load(), 60_000);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(timer);
    };
  }, [load]);

  async function update(
    item: Appointment,
    action: "accept" | "reject" | "cancel" | "complete",
  ) {
    let body: { rejectionReason: string } | undefined;
    if (action === "reject" || action === "cancel") {
      const reason = window.prompt(
        action === "reject" ? "Reason for declining" : "Reason for cancelling",
      );
      if (reason === null) return;
      body = { rejectionReason: reason.trim() || "No reason supplied" };
    }
    setBusyId(item.id);
    setError("");
    setNotice("");
    try {
      await careRequest(
        `appointments/${encodeURIComponent(item.id)}/${action}`,
        "PATCH",
        body,
      );
      setNotice(
        `Appointment ${action === "accept" ? "accepted" : action === "complete" ? "completed" : action === "reject" ? "declined" : "cancelled"}.`,
      );
      await load();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to update appointment.",
      );
    } finally {
      setBusyId("");
    }
  }

  const upcoming = items.filter(
    (item) => !["COMPLETED", "CANCELLED", "REJECTED"].includes(item.status),
  );
  const history = items.filter((item) =>
    ["COMPLETED", "CANCELLED", "REJECTED", "NO_SHOW"].includes(item.status),
  );

  function renderItem(item: Appointment) {
    const pending = item.status === "PENDING" || item.status === "REQUESTED";
    const accepted = item.status === "ACCEPTED" || item.status === "CONFIRMED";
    return (
      <li className={styles.item} key={item.id}>
        <div className={styles.itemHead}>
          <strong>
            {item.appointmentNumber ? `${item.appointmentNumber} · ` : ""}
            {dateTime(item.startTime)}
            {item.endTime ? ` – ${dateTime(item.endTime)}` : ""}
          </strong>
          <span className={styles.status}>{item.status || "Status unavailable"}</span>
        </div>
        <span>
          {role === "patient"
            ? item.practitionerName || "Medical practitioner"
            : item.patientName || item.patientId || "Patient"}
        </span>
        {(item.facilityName || item.facilityCity || item.facilityState) && (
          <span>
            {[item.facilityName, item.facilityCity, item.facilityState]
              .filter(Boolean)
              .join(", ")}
          </span>
        )}
        {item.type && <span>{item.type}</span>}
        {item.reason && <span>Reason: {item.reason}</span>}
        {item.id && (
          <div className={styles.actions}>
            <Link
              className={styles.link}
              href={`/${role === "patient" ? "patient" : "hospital"}/appointments/${encodeURIComponent(item.id)}`}
            >
              View consultation
            </Link>
            {role === "practitioner" && pending && (
              <>
                <button
                  className={styles.button}
                  disabled={Boolean(busyId)}
                  onClick={() => void update(item, "accept")}
                  type="button"
                >
                  Accept
                </button>
                <button
                  className={styles.dangerButton}
                  disabled={Boolean(busyId)}
                  onClick={() => void update(item, "reject")}
                  type="button"
                >
                  Decline
                </button>
              </>
            )}
            {accepted && item.canCancel && (
              <>
                <button
                  className={styles.dangerButton}
                  disabled={Boolean(busyId)}
                  onClick={() => void update(item, "cancel")}
                  type="button"
                >
                  Cancel
                </button>
                {role === "practitioner" && (
                  <button
                    className={styles.secondaryButton}
                    disabled={Boolean(busyId)}
                    onClick={() => void update(item, "complete")}
                    type="button"
                  >
                    Mark complete
                  </button>
                )}
              </>
            )}
          </div>
        )}
      </li>
    );
  }

  return (
    <div className={`${styles.page} ${styles.stack}`}>
      <section className={styles.card}>
        <h2>Appointments</h2>
        <div className={styles.cardBody}>
          <p className={styles.intro}>
            {role === "patient"
              ? "Track booking requests and join accepted consultations."
              : "Review booking requests, confirm times, and see your consultation history."}
          </p>
          {loading ? (
            <p className={styles.muted}>Loading appointments…</p>
          ) : upcoming.length ? (
            <ul className={styles.list}>{upcoming.map(renderItem)}</ul>
          ) : (
            <p className={styles.muted}>No upcoming appointments.</p>
          )}
        </div>
      </section>
      <section className={styles.card}>
        <h2>Session history</h2>
        <div className={styles.cardBody}>
          {history.length ? (
            <ul className={styles.list}>{history.map(renderItem)}</ul>
          ) : (
            <p className={styles.muted}>No previous sessions yet.</p>
          )}
        </div>
      </section>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className={styles.notice} role="status">
          {notice}
        </p>
      )}
    </div>
  );
}
