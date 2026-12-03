"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";

import { appointments, careRequest, type Appointment } from "../data";
import styles from "./appointment-alerts.module.css";

export function AppointmentAlerts({ role }: { role: "patient" | "practitioner" }) {
  const [items, setItems] = useState<Appointment[]>([]);
  const [now, setNow] = useState<number | null>(null);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const notified = useRef(new Set<string>());

  useEffect(() => {
    if (typeof Notification !== "undefined" && Notification.permission === "granted") {
      const initial = window.setTimeout(() => setNotificationsEnabled(true), 0);
      return () => window.clearTimeout(initial);
    }
  }, []);

  useEffect(() => {
    const initial = window.setTimeout(() => setNow(Date.now()), 0);
    const clock = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(clock);
    };
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const result = appointments(await careRequest("appointments"));
        if (active) setItems(result);
      } catch {
        // Appointment pages show API errors; reminders remain unobtrusive.
      }
    }
    void load();
    const timer = window.setInterval(() => void load(), 60_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  const imminent = useMemo(
    () =>
      items.filter((item) => {
        if (
          now === null ||
          !["ACCEPTED", "CONFIRMED", "IN_PROGRESS"].includes(item.status)
        )
          return false;
        const start = Date.parse(item.startTime);
        return (
          Number.isFinite(start) &&
          start - now <= 15 * 60_000 &&
          start - now >= -60 * 60_000
        );
      }),
    [items, now],
  );
  const pending = useMemo(
    () =>
      role === "practitioner"
        ? items.filter((item) => ["PENDING", "REQUESTED"].includes(item.status))
        : [],
    [items, role],
  );

  useEffect(() => {
    if (
      !notificationsEnabled ||
      typeof Notification === "undefined" ||
      Notification.permission !== "granted"
    )
      return;
    for (const item of imminent) {
      const key = `${item.id}:meeting`;
      if (!item.id || notified.current.has(key)) continue;
      notified.current.add(key);
      new Notification("UniHealth consultation reminder", {
        body: "Your accepted consultation is starting soon.",
      });
    }
    for (const item of pending) {
      const key = `${item.id}:booking`;
      if (!item.id || notified.current.has(key)) continue;
      notified.current.add(key);
      new Notification("New UniHealth booking request", {
        body: "A patient has requested a consultation time.",
      });
    }
  }, [imminent, pending, notificationsEnabled]);

  async function enableNotifications() {
    if (typeof Notification === "undefined") return;
    const permission = await Notification.requestPermission();
    setNotificationsEnabled(permission === "granted");
  }

  if (!pending.length && !imminent.length) return null;
  const href = role === "patient" ? "/patient/appointments" : "/hospital/appointments";
  return (
    <aside aria-label="Appointment notifications" className={styles.alert}>
      <div role="status">
        {pending.length > 0 && (
          <p>
            {pending.length} booking request{pending.length === 1 ? "" : "s"} awaiting
            your response.
          </p>
        )}
        {imminent.length > 0 && (
          <p>
            Your consultation is starting soon.{" "}
            <Link href={href}>Open appointments</Link>
          </p>
        )}
      </div>
      {typeof Notification !== "undefined" && Notification.permission === "default" && (
        <button onClick={() => void enableNotifications()} type="button">
          Enable desktop alerts
        </button>
      )}
    </aside>
  );
}
