"use client";

import { useState } from "react";
import { DashboardPanel } from "@/components/layouts/dashboard-panel";
import { usePatientData } from "@/features/patient-profile/use-patient-data";
import { vitalDate, vitalDetails } from "@/features/patient-profile/vital-record";
import styles from "./record-list-screen.module.css";
import { LiveAddForm } from "./live-add-form";

type Kind = "medical" | "vitals" | "hospitals";
type Entry = Record<string, unknown>;
const config = {
  medical: { title: "Medical Records", resource: "medical-records" },
  vitals: { title: "Vital History", resource: "vitals" },
  hospitals: { title: "Hospitals Visited", resource: "hospital-visits" },
} as const;

function text(value: unknown) {
  return typeof value === "string" || typeof value === "number" ? String(value) : "";
}

function Rows({ kind }: { kind: Kind }) {
  const { data, error, loading, reload } = usePatientData<Entry[]>(
    config[kind].resource,
  );
  const [deletingId, setDeletingId] = useState("");
  const [deleteError, setDeleteError] = useState("");
  async function remove(id: string) {
    if (!window.confirm("Delete this entry? This action may be permanent.")) return;
    setDeletingId(id);
    setDeleteError("");
    try {
      const response = await fetch(
        `/api/patient/${kind === "medical" ? "medical-records" : "vitals"}/${encodeURIComponent(id)}`,
        { method: "DELETE" },
      );
      const payload: unknown = await response.json().catch(() => ({}));
      const result = payload && typeof payload === "object" ? (payload as Entry) : {};
      if (!response.ok || result.success === false)
        throw new Error(text(result.message) || "Delete failed.");
      reload();
    } catch (cause) {
      setDeleteError(cause instanceof Error ? cause.message : "Delete failed.");
    } finally {
      setDeletingId("");
    }
  }
  if (loading) return <p role="status">Loading {config[kind].title.toLowerCase()}…</p>;
  if (error) return <p role="alert">{error}</p>;
  if (!Array.isArray(data) || data.length === 0)
    return <p>No {config[kind].title.toLowerCase()} have been recorded yet.</p>;
  return (
    <>
      {deleteError && <p role="alert">{deleteError}</p>}
      {data.map((entry, index) => {
        const measurements = kind === "vitals" ? vitalDetails(entry) : [];
        const hospital =
          entry.hospital && typeof entry.hospital === "object"
            ? (entry.hospital as Entry)
            : null;
        const title =
          kind === "medical"
            ? text(entry.title || entry.recordType)
            : kind === "vitals"
              ? "Vital measurements"
              : text(hospital?.name || entry.hospitalName || entry.reason);
        const detail =
          kind === "medical"
            ? text(entry.description)
            : kind === "vitals"
              ? measurements.join(" · ")
              : text(entry.reason || hospital?.address);
        const date =
          kind === "vitals"
            ? vitalDate(entry)
            : text(entry.recordDate || entry.measuredAt || entry.visitDate);
        return (
          <div className={styles.recordRow} key={text(entry.id) || index}>
            <strong>{title || "Record"}</strong>
            <span>{detail || "No measurements supplied by the backend"}</span>
            <div className={styles.rowActions}>
              {date && <small>{new Date(date).toLocaleDateString()}</small>}
              {kind !== "hospitals" && typeof entry.id === "string" && (
                <button
                  disabled={deletingId === entry.id}
                  onClick={() => void remove(entry.id as string)}
                  type="button"
                >
                  {deletingId === entry.id ? "Deleting…" : "Delete"}
                </button>
              )}
            </div>
          </div>
        );
      })}
    </>
  );
}

export function LiveRecordListScreen({ kind }: { kind: Kind }) {
  const [version, setVersion] = useState(0);
  return (
    <DashboardPanel
      title={config[kind].title}
      footer={
        <LiveAddForm kind={kind} onSaved={() => setVersion((value) => value + 1)} />
      }
    >
      <Rows key={version} kind={kind} />
    </DashboardPanel>
  );
}
