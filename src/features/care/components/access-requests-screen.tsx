"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";

import { accessRequests, careRequest, dateTime, type AccessRequest } from "../data";
import styles from "./care-screen.module.css";

export function AccessRequestsScreen({ role }: { role: "patient" | "practitioner" }) {
  const [items, setItems] = useState<AccessRequest[]>([]);
  const [patientId, setPatientId] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    try {
      const path = role === "patient" ? "access-requests" : "access-requests/sent";
      const requests = accessRequests(await careRequest(path));
      setItems(requests);
      setError("");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to load access requests.",
      );
    } finally {
      setLoading(false);
    }
  }, [role]);

  useEffect(() => {
    const initial = window.setTimeout(() => void load(), 0);
    const timer = window.setInterval(() => void load(), 60_000);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(timer);
    };
  }, [load]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const targetPatientId = patientId.trim();
    const activeRequest = items.find(
      (item) =>
        item.patientId.toLowerCase() === targetPatientId.toLowerCase() &&
        ["PENDING", "APPROVED"].includes(item.status),
    );
    if (activeRequest) {
      setError(
        activeRequest.status === "APPROVED"
          ? "This patient already has an active approved access request."
          : "This patient already has a pending access request.",
      );
      return;
    }
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await careRequest("access-requests", "POST", {
        patientId: patientId.trim(),
        reason: reason.trim(),
      });
      setPatientId("");
      setReason("");
      setNotice(
        "Request sent. The patient must approve it before you can access records.",
      );
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to send request.");
    } finally {
      setBusy(false);
    }
  }

  async function respond(id: string, action: "approve" | "reject") {
    let body: { rejectionReason: string } | undefined;
    if (
      action === "approve" &&
      !window.confirm(
        "Approve this practitioner's request to view your medical records?",
      )
    )
      return;
    if (action === "reject") {
      const reason = window.prompt("Reason for declining this request");
      if (reason === null) return;
      body = { rejectionReason: reason.trim() || "No reason supplied" };
    }
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await careRequest(
        `access-requests/${encodeURIComponent(id)}/${action}`,
        "PATCH",
        body,
      );
      setNotice(
        action === "approve"
          ? "Medical record access approved for this practitioner."
          : "Access request declined.",
      );
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to update request.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={`${styles.page} ${styles.stack}`}>
      {role === "practitioner" && (
        <section className={styles.card}>
          <h2>Request patient record access</h2>
          <div className={styles.cardBody}>
            <p className={styles.intro}>
              Explain why you need access. The patient decides whether to approve your
              request.
            </p>
            <form className={styles.form} onSubmit={send}>
              <label className={styles.field}>
                Patient ID
                <input
                  autoComplete="off"
                  maxLength={100}
                  onChange={(event) => setPatientId(event.target.value)}
                  required
                  value={patientId}
                />
              </label>
              <label className={styles.field}>
                Reason
                <textarea
                  maxLength={1000}
                  onChange={(event) => setReason(event.target.value)}
                  required
                  value={reason}
                />
              </label>
              <button
                className={styles.button}
                disabled={
                  busy ||
                  items.some(
                    (item) =>
                      item.patientId.toLowerCase() === patientId.trim().toLowerCase() &&
                      ["PENDING", "APPROVED"].includes(item.status),
                  )
                }
                type="submit"
              >
                Send access request
              </button>
            </form>
          </div>
        </section>
      )}
      <section className={styles.card}>
        <h2>
          {role === "patient" ? "Requests to view your records" : "Requests sent"}
        </h2>
        <div className={styles.cardBody}>
          {loading ? (
            <p className={styles.muted}>Loading requests…</p>
          ) : items.length === 0 ? (
            <p className={styles.muted}>No access requests yet.</p>
          ) : (
            <ul className={styles.list}>
              {items.map((item) => (
                <li className={styles.item} key={item.id}>
                  <div className={styles.itemHead}>
                    <strong>
                      {role === "patient"
                        ? item.practitionerName || "Medical practitioner"
                        : item.patientId || "Patient"}
                    </strong>
                    <span className={styles.status}>{item.status || "PENDING"}</span>
                  </div>
                  {role === "patient" && item.hospitalName && (
                    <span>{item.hospitalName}</span>
                  )}
                  {role === "patient" && item.specialty && (
                    <span>{item.specialty}</span>
                  )}
                  {item.reason && <span>Reason: {item.reason}</span>}
                  {item.createdAt && (
                    <span className={styles.muted}>
                      Requested {dateTime(item.createdAt)}
                    </span>
                  )}
                  {role === "patient" &&
                    item.status === "APPROVED" &&
                    item.expiresAt && (
                      <span className={styles.muted}>
                        Record access expires {dateTime(item.expiresAt)}
                      </span>
                    )}
                  {role === "patient" && item.status === "PENDING" && item.id && (
                    <div className={styles.actions}>
                      <button
                        className={styles.button}
                        disabled={busy}
                        onClick={() => void respond(item.id, "approve")}
                        type="button"
                      >
                        Approve
                      </button>
                      <button
                        className={styles.dangerButton}
                        disabled={busy}
                        onClick={() => void respond(item.id, "reject")}
                        type="button"
                      >
                        Decline
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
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
