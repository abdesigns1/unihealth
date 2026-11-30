"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

import { demoPatient } from "@/mocks/unihealth-demo";
import { AuthorizedPatientView } from "./authorized-patient-view";

import styles from "./hospital-search-screen.module.css";

export function HospitalSearchScreen({ connected }: { connected: boolean }) {
  const router = useRouter();
  const [patientId, setPatientId] = useState("");
  const [accessCode, setAccessCode] = useState("");
  const [notice, setNotice] = useState("");
  const [result, setResult] = useState<Record<string, unknown> | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const clear = () => {
      setPatientId("");
      setAccessCode("");
      setResult(null);
    };
    const clearRestoredPage = (event: PageTransitionEvent) => {
      if (event.persisted) clear();
    };
    window.addEventListener("pagehide", clear);
    window.addEventListener("pageshow", clearRestoredPage);
    return () => {
      window.removeEventListener("pagehide", clear);
      window.removeEventListener("pageshow", clearRestoredPage);
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (connected) {
      setBusy(true);
      setNotice("");
      setResult(null);
      try {
        const response = await fetch("/api/hospital/access", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ patientId, accessCode }),
        });
        const payload: unknown = await response.json();
        const object =
          payload && typeof payload === "object"
            ? (payload as Record<string, unknown>)
            : {};
        if (!response.ok || object.success === false)
          throw new Error(
            typeof object.message === "string" ? object.message : "Access was denied.",
          );
        const data =
          object.data && typeof object.data === "object"
            ? (object.data as Record<string, unknown>)
            : object;
        setPatientId("");
        setAccessCode("");
        setResult(data);
      } catch (error) {
        setNotice(error instanceof Error ? error.message : "Access was denied.");
      } finally {
        setBusy(false);
      }
      return;
    }
    if (patientId.trim().toUpperCase() === demoPatient.id) {
      setPatientId("");
      router.push(`/hospital/patients/${demoPatient.id}`);
      return;
    }
    setNotice(
      `Live patient search is not connected. Enter ${demoPatient.id} to preview the fictional patient screen.`,
    );
  }

  return (
    <section className={styles.searchScreen}>
      <form autoComplete="off" onSubmit={handleSubmit}>
        <label htmlFor="hospital-patient-id">Enter Patient ID</label>
        <input
          autoComplete="off"
          id="hospital-patient-id"
          maxLength={20}
          onChange={(event) => {
            setPatientId(event.target.value);
            setNotice("");
          }}
          placeholder="XXXXXX"
          required
          value={patientId}
        />
        {connected && (
          <>
            <label className={styles.codeLabel} htmlFor="hospital-access-code">
              Patient access code
            </label>
            <input
              autoComplete="off"
              id="hospital-access-code"
              maxLength={40}
              onChange={(event) => setAccessCode(event.target.value)}
              required
              value={accessCode}
            />
          </>
        )}
        <button disabled={busy} type="submit">
          {busy ? "Checking access…" : "Search"}
        </button>
      </form>
      {!connected && (
        <p className={styles.hint}>
          Use {demoPatient.id} to view the sample patient profile.
        </p>
      )}
      {notice && (
        <p className={styles.notice} role="status">
          {notice}
        </p>
      )}
      {result && <AuthorizedPatientView response={result} />}
    </section>
  );
}
