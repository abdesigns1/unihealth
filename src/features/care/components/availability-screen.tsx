"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";

import { careRequest, dateTime, slots, type Slot } from "../data";
import styles from "./care-screen.module.css";

export function AvailabilityScreen() {
  const [items, setItems] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");

  const load = useCallback(async () => {
    try {
      setItems(slots(await careRequest("availability")));
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load times.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const initial = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(initial);
  }, [load]);

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (new Date(end).getTime() <= new Date(start).getTime()) {
      setError("End time must be after the start time.");
      return;
    }
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await careRequest("availability", "POST", {
        slots: [
          {
            startTime: new Date(start).toISOString(),
            endTime: new Date(end).toISOString(),
          },
        ],
      });
      setStart("");
      setEnd("");
      setNotice("Consultation time added.");
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to add this time.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Remove this consultation time?")) return;
    setBusy(true);
    setError("");
    try {
      await careRequest(`availability/${encodeURIComponent(id)}`, "DELETE");
      setNotice("Consultation time removed.");
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to remove this time.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={`${styles.page} ${styles.stack}`}>
      <section className={styles.card}>
        <h2>Consultation availability</h2>
        <div className={styles.cardBody}>
          <p className={styles.intro}>
            Publish times patients can request. All times are shown in your local
            timezone.
          </p>
          <form className={styles.form} onSubmit={create}>
            <div className={styles.row}>
              <label className={styles.field}>
                Starts at
                <input
                  onChange={(event) => setStart(event.target.value)}
                  required
                  type="datetime-local"
                  value={start}
                />
              </label>
              <label className={styles.field}>
                Ends at
                <input
                  onChange={(event) => setEnd(event.target.value)}
                  required
                  type="datetime-local"
                  value={end}
                />
              </label>
            </div>
            <button className={styles.button} disabled={busy} type="submit">
              Add time
            </button>
          </form>
        </div>
      </section>
      <section className={styles.card}>
        <h2>Your times</h2>
        <div className={styles.cardBody}>
          {loading ? (
            <p className={styles.muted}>Loading times…</p>
          ) : items.length === 0 ? (
            <p className={styles.muted}>No consultation times published yet.</p>
          ) : (
            <ul className={styles.list}>
              {items.map((slot) => (
                <li className={styles.item} key={slot.id || slot.startTime}>
                  <div className={styles.itemHead}>
                    <strong>
                      {dateTime(slot.startTime)} – {dateTime(slot.endTime)}
                    </strong>
                    <span className={styles.status}>{slot.status || "OPEN"}</span>
                  </div>
                  {slot.id && (
                    <div className={styles.actions}>
                      <button
                        className={styles.dangerButton}
                        disabled={busy}
                        onClick={() => void remove(slot.id)}
                        type="button"
                      >
                        Remove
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
