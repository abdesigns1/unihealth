"use client";

import { useEffect, useState } from "react";

import { DashboardPanel } from "@/components/layouts/dashboard-panel";
import styles from "./access-logs-screen.module.css";

type Log = Record<string, unknown>;
const value = (item: unknown) =>
  typeof item === "string" || typeof item === "number" ? String(item) : "";

export function AccessLogsScreen() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch("/api/hospital/access-logs", {
          cache: "no-store",
          signal: controller.signal,
        });
        const payload: unknown = await response.json();
        const envelope =
          payload && typeof payload === "object"
            ? (payload as Record<string, unknown>)
            : {};
        if (!response.ok || envelope.success === false)
          throw new Error(value(envelope.message) || "Unable to load access logs.");
        const data = envelope.data ?? envelope;
        const collection = Array.isArray(data)
          ? data
          : data && typeof data === "object"
            ? ((data as Record<string, unknown>).logs ??
              (data as Record<string, unknown>).items)
            : null;
        setLogs(
          Array.isArray(collection)
            ? collection.filter((item) => item && typeof item === "object")
            : [],
        );
      } catch (cause) {
        if (!controller.signal.aborted)
          setError(
            cause instanceof Error ? cause.message : "Unable to load access logs.",
          );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, []);

  return (
    <DashboardPanel title="Patient Access Logs">
      {loading && <p role="status">Loading access logs…</p>}
      {error && <p role="alert">{error}</p>}
      {!loading && !error && logs.length === 0 && (
        <p>No access events have been recorded yet.</p>
      )}
      {logs.length > 0 && (
        <ul className={styles.logs}>
          {logs.map((log, index) => {
            const patient =
              log.patient && typeof log.patient === "object"
                ? (log.patient as Log)
                : {};
            const when = value(log.createdAt || log.accessedAt || log.timestamp);
            return (
              <li key={value(log.id) || index}>
                <strong>
                  {value(log.action || log.eventType || log.status) || "Patient access"}
                </strong>
                <span>
                  {value(log.patientId || patient.patientId) ||
                    "Patient ID unavailable"}
                </span>
                {when && (
                  <time dateTime={when}>
                    {Number.isNaN(Date.parse(when))
                      ? when
                      : new Date(when).toLocaleString()}
                  </time>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </DashboardPanel>
  );
}
