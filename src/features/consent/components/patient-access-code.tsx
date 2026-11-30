"use client";

import { useEffect, useState } from "react";

import styles from "./patient-access-code.module.css";

export function PatientAccessCode({
  patientId,
  accessCode,
}: {
  patientId?: string;
  accessCode?: string;
}) {
  const [revealed, setRevealed] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const hide = () => {
      if (document.visibilityState === "hidden") {
        setRevealed(false);
        setNotice("");
      }
    };
    document.addEventListener("visibilitychange", hide);
    return () => document.removeEventListener("visibilitychange", hide);
  }, []);

  async function copyDetails() {
    if (!patientId || !accessCode) return;
    try {
      await navigator.clipboard.writeText(
        `Patient ID: ${patientId}\nAccess code: ${accessCode}`,
      );
      setNotice("Patient ID and access code copied.");
    } catch {
      setNotice("Copy is unavailable. You can select the code on screen.");
    }
  }

  return (
    <section aria-label="Patient access details" className={styles.card}>
      <h2>Share access with a hospital</h2>
      <p>
        Give your patient ID and access code only to medical personnel you choose. The
        hospital must sign in before requesting your record.
      </p>
      <dl>
        <div>
          <dt>Patient ID</dt>
          <dd>{patientId || "Unavailable"}</dd>
        </div>
        <div>
          <dt>Access code</dt>
          <dd>
            {!accessCode ? (
              "Unavailable in your profile response"
            ) : revealed ? (
              <code>{accessCode}</code>
            ) : (
              <span aria-label="Access code hidden">••••••••</span>
            )}
          </dd>
        </div>
      </dl>
      {accessCode && (
        <div className={styles.actions}>
          <button
            aria-pressed={revealed}
            onClick={() => {
              setRevealed((value) => !value);
              setNotice("");
            }}
            type="button"
          >
            {revealed ? "Hide code" : "Show code"}
          </button>
          {revealed && (
            <button onClick={() => void copyDetails()} type="button">
              Copy ID and code
            </button>
          )}
        </div>
      )}
      {notice && (
        <p className={styles.notice} role="status">
          {notice}
        </p>
      )}
    </section>
  );
}
