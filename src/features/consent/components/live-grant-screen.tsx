"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

import { DashboardPanel } from "@/components/layouts/dashboard-panel";
import { usePatientData } from "@/features/patient-profile/use-patient-data";
import { PatientAccessCode } from "./patient-access-code";

import styles from "./live-grant-screen.module.css";

type Grant = {
  id: string;
  facility: string;
  scopes: string[];
  expiresAt: string;
  status: string;
};

type IssuedCode = { code: string; expiresAt: string };

const scopeOptions = [
  { value: "profile", label: "Profile" },
  { value: "medical_records", label: "Medical records" },
  { value: "vitals", label: "Vital history" },
  { value: "hospital_visits", label: "Hospitals visited" },
  { value: "documents", label: "Documents" },
] as const;

function object(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function string(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function grantList(payload: unknown): Grant[] {
  const root = object(payload);
  const data = root.data ?? payload;
  const container = object(data);
  const items = Array.isArray(data) ? data : (container.grants ?? container.items);
  if (!Array.isArray(items)) return [];
  return items.flatMap((item) => {
    const grant = object(item);
    const id = string(grant.id || grant.grantId);
    if (!id) return [];
    const facility = object(grant.facility);
    return [
      {
        id,
        facility:
          string(facility.name || grant.facilityName || grant.facilityId) || "Facility",
        scopes: Array.isArray(grant.scopes)
          ? grant.scopes.filter((scope): scope is string => typeof scope === "string")
          : [],
        expiresAt: string(grant.expiresAt),
        status: string(grant.status) || "Active",
      },
    ];
  });
}

function dateTime(value: string) {
  const parsed = Date.parse(value);
  return Number.isNaN(parsed)
    ? "Expiry unavailable"
    : new Date(parsed).toLocaleString();
}

export function LiveGrantScreen({ enabled }: { enabled: boolean }) {
  const { data: profile, error: profileError } = usePatientData<{
    patientId?: string;
    accessCode?: string;
    user?: { patientProfile?: { patientId?: string; accessCode?: string } };
  }>("profile");
  const formRef = useRef<HTMLFormElement>(null);
  const [issued, setIssued] = useState<IssuedCode | null>(null);
  const [grants, setGrants] = useState<Grant[]>([]);
  const [loading, setLoading] = useState(enabled);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const form = formRef.current;
    const clear = () => {
      setIssued(null);
      form?.reset();
    };
    window.addEventListener("pagehide", clear);
    return () => {
      window.removeEventListener("pagehide", clear);
      form?.reset();
    };
  }, []);

  useEffect(() => {
    if (!issued) return;
    const remaining = Date.parse(issued.expiresAt) - Date.now();
    const timer = window.setTimeout(() => setIssued(null), Math.max(0, remaining));
    return () => window.clearTimeout(timer);
  }, [issued]);

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      try {
        const response = await fetch("/api/patient/access-grants", {
          cache: "no-store",
          signal: controller.signal,
        });
        const payload: unknown = await response.json();
        const envelope = object(payload);
        if (!response.ok || envelope.success === false)
          throw new Error(string(envelope.message) || "Unable to load access grants.");
        if (!controller.signal.aborted) setGrants(grantList(payload));
      } catch (error) {
        if (!controller.signal.aborted)
          setNotice(
            error instanceof Error ? error.message : "Unable to load access grants.",
          );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [enabled, version]);

  async function createGrant(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!enabled) return;
    const form = new FormData(event.currentTarget);
    const body = {
      facilityId: string(form.get("facilityId")).trim(),
      scopes: form.getAll("scopes").map(String),
      expiresInMinutes: Number(form.get("expiresInMinutes")),
      consent: form.get("consent") === "on",
    };
    if (!body.scopes.length) {
      setNotice("Choose at least one record type to share.");
      return;
    }
    setBusy(true);
    setIssued(null);
    setNotice("");
    try {
      const response = await fetch("/api/patient/access-grants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const payload: unknown = await response.json();
      const envelope = object(payload);
      if (!response.ok || envelope.success === false)
        throw new Error(string(envelope.message) || "Unable to create access grant.");
      const data = object(envelope.data ?? envelope);
      const grant = object(data.grant);
      const code = string(data.accessCode || data.code || grant.accessCode);
      const expiresAt = string(data.expiresAt || grant.expiresAt);
      if (code && expiresAt && Date.parse(expiresAt) > Date.now()) {
        setIssued({ code, expiresAt });
        setNotice("Share this code only with staff at the selected facility.");
      } else {
        setNotice(
          "The backend did not return a usable code and expiry. Do not share an old code.",
        );
      }
      formRef.current?.reset();
      setVersion((current) => current + 1);
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : "Unable to create access grant.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function revokeGrant(id: string) {
    if (!window.confirm("Revoke this facility's access grant?")) return;
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch(
        `/api/patient/access-grants/${encodeURIComponent(id)}`,
        {
          method: "DELETE",
        },
      );
      const payload: unknown = await response.json();
      const envelope = object(payload);
      if (!response.ok || envelope.success === false)
        throw new Error(string(envelope.message) || "Unable to revoke access.");
      setIssued(null);
      setNotice("Access grant revoked.");
      setVersion((current) => current + 1);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to revoke access.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <DashboardPanel title="Share Patient ID and Access Code">
      <div className={styles.content}>
        {profileError && (
          <p className={styles.notice} role="alert">
            {profileError}
          </p>
        )}
        <PatientAccessCode
          patientId={profile?.patientId || profile?.user?.patientProfile?.patientId}
          accessCode={profile?.accessCode || profile?.user?.patientProfile?.accessCode}
        />
        {!enabled && (
          <p className={styles.notice} role="status">
            Your existing code is supplied by the backend. It has no documented expiry
            or revocation controls. New facility-specific grants are waiting for a
            confirmed backend endpoint; the form below shows those planned steps.
          </p>
        )}
        <form
          autoComplete="off"
          className={styles.form}
          onSubmit={createGrant}
          ref={formRef}
        >
          <label>
            Verified facility ID
            <input
              name="facilityId"
              placeholder="ID provided by the hospital"
              required
              maxLength={100}
              pattern="[A-Za-z0-9_-]{3,100}"
            />
          </label>
          <fieldset>
            <legend>Records this facility may view</legend>
            <div className={styles.scopes}>
              {scopeOptions.map((scope) => (
                <label key={scope.value}>
                  <input type="checkbox" name="scopes" value={scope.value} />
                  {scope.label}
                </label>
              ))}
            </div>
          </fieldset>
          <label>
            Access expires after
            <select name="expiresInMinutes" defaultValue="60">
              <option value="15">15 minutes</option>
              <option value="60">1 hour</option>
              <option value="1440">24 hours</option>
            </select>
          </label>
          <label className={styles.consent}>
            <input type="checkbox" name="consent" required />I authorize this facility
            to view only the selected records until the grant expires or I revoke it.
          </label>
          <button disabled={!enabled || busy} type="submit">
            {busy ? "Creating…" : "Generate access code"}
          </button>
        </form>
        {notice && enabled && (
          <p className={styles.notice} role="status">
            {notice}
          </p>
        )}
        {issued && (
          <div className={styles.issued}>
            <p>
              Share your patient ID and this one-time code with the selected facility:
            </p>
            <strong>{issued.code}</strong>
            <p>
              Expires:{" "}
              <time dateTime={issued.expiresAt}>{dateTime(issued.expiresAt)}</time>
            </p>
          </div>
        )}
        {enabled && (
          <section className={styles.grants} aria-label="Access grants">
            <h2>Access grants</h2>
            {loading ? (
              <p>Loading grants…</p>
            ) : grants.length === 0 ? (
              <p>No access grants to show.</p>
            ) : (
              <ul>
                {grants.map((grant) => (
                  <li key={grant.id}>
                    <div>
                      <strong>{grant.facility}</strong>
                      <span>
                        {grant.scopes
                          .map((scope) => scope.replaceAll("_", " "))
                          .join(", ")}
                      </span>
                      <small>
                        {grant.status} · {dateTime(grant.expiresAt)}
                      </small>
                    </div>
                    {grant.status.toLowerCase() === "active" && (
                      <button
                        disabled={busy}
                        onClick={() => void revokeGrant(grant.id)}
                        type="button"
                      >
                        Revoke
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </div>
    </DashboardPanel>
  );
}
