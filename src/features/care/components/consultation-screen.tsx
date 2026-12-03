"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type {
  IAgoraRTCClient,
  ICameraVideoTrack,
  IMicrophoneAudioTrack,
} from "agora-rtc-sdk-ng";

import { careRequest, data, dateTime, object, value } from "../data";
import styles from "./care-screen.module.css";
import videoStyles from "./consultation-screen.module.css";

type Medicine = {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  notes: string;
};
const emptyMedicine = (): Medicine => ({
  name: "",
  dosage: "",
  frequency: "",
  duration: "",
  notes: "",
});

export function ConsultationScreen({
  id,
  role,
}: {
  id: string;
  role: "patient" | "practitioner";
}) {
  const [appointment, setAppointment] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [joining, setJoining] = useState(false);
  const [joined, setJoined] = useState(false);
  const [diagnosis, setDiagnosis] = useState("");
  const [notes, setNotes] = useState("");
  const [medicines, setMedicines] = useState<Medicine[]>([emptyMedicine()]);
  const [saving, setSaving] = useState(false);
  const localRef = useRef<HTMLDivElement>(null);
  const remoteRef = useRef<HTMLDivElement>(null);
  const clientRef = useRef<IAgoraRTCClient | null>(null);
  const tracksRef = useRef<[IMicrophoneAudioTrack, ICameraVideoTrack] | null>(null);

  useEffect(() => {
    let active = true;
    void careRequest(`appointments/${encodeURIComponent(id)}`)
      .then((payload) => {
        if (active) setAppointment(object(data(payload)));
      })
      .catch((cause) => {
        if (active)
          setError(
            cause instanceof Error ? cause.message : "Unable to load consultation.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
      const tracks = tracksRef.current;
      tracks?.forEach((track) => {
        track.stop();
        track.close();
      });
      tracksRef.current = null;
      const client = clientRef.current;
      clientRef.current = null;
      if (client) void client.leave();
    };
  }, [id]);

  async function join() {
    setJoining(true);
    setError("");
    try {
      const payload = await careRequest(
        `appointments/${encodeURIComponent(id)}/video-token`,
        "POST",
      );
      const credential = object(data(payload));
      const appId = value(credential.appId);
      const channel = value(credential.channel);
      const token = value(credential.token);
      const uid = credential.uid;
      if (
        !appId ||
        !channel ||
        !token ||
        !(typeof uid === "number" || typeof uid === "string")
      )
        throw new Error("The video service did not return complete call credentials.");

      const AgoraRTC = (await import("agora-rtc-sdk-ng")).default;
      const client = AgoraRTC.createClient({ mode: "rtc", codec: "vp8" });
      clientRef.current = client;
      client.on("user-published", async (user, mediaType) => {
        await client.subscribe(user, mediaType);
        if (mediaType === "video" && remoteRef.current)
          user.videoTrack?.play(remoteRef.current);
        if (mediaType === "audio") user.audioTrack?.play();
      });
      client.on("user-unpublished", (_user, mediaType) => {
        if (mediaType === "video" && remoteRef.current)
          remoteRef.current.replaceChildren();
      });
      await client.join(appId, channel, token, uid);
      const tracks = await AgoraRTC.createMicrophoneAndCameraTracks();
      tracksRef.current = tracks;
      if (localRef.current) tracks[1].play(localRef.current);
      await client.publish(tracks);
      setJoined(true);
    } catch (cause) {
      const tracks = tracksRef.current;
      tracks?.forEach((track) => {
        track.stop();
        track.close();
      });
      tracksRef.current = null;
      if (clientRef.current) await clientRef.current.leave().catch(() => {});
      clientRef.current = null;
      setError(cause instanceof Error ? cause.message : "Unable to join the call.");
    } finally {
      setJoining(false);
    }
  }

  async function leave() {
    tracksRef.current?.forEach((track) => {
      track.stop();
      track.close();
    });
    tracksRef.current = null;
    if (clientRef.current) await clientRef.current.leave().catch(() => {});
    clientRef.current = null;
    localRef.current?.replaceChildren();
    remoteRef.current?.replaceChildren();
    setJoined(false);
  }

  function editMedicine(index: number, key: keyof Medicine, text: string) {
    setMedicines((current) =>
      current.map((item, position) =>
        position === index ? { ...item, [key]: text } : item,
      ),
    );
  }

  async function prescribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await careRequest(`prescriptions/${encodeURIComponent(id)}`, "POST", {
        diagnosis: diagnosis.trim(),
        medications: medicines.map((medicine) =>
          Object.fromEntries(
            Object.entries(medicine).filter(([, entry]) => entry.trim()),
          ),
        ),
        notes: notes.trim(),
      });
      setDiagnosis("");
      setNotes("");
      setMedicines([emptyMedicine()]);
      setNotice("Prescription saved for this appointment.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save prescription.");
    } finally {
      setSaving(false);
    }
  }

  const slot = object(appointment?.slot ?? appointment?.availability);
  const status = value(appointment?.status).toUpperCase();
  const scheduledAt = value(
    appointment?.scheduledAt,
    slot.startTime,
    appointment?.startTime,
  );
  const facility = object(appointment?.facility);
  const canJoin = ["ACCEPTED", "CONFIRMED", "IN_PROGRESS"].includes(status);
  return (
    <div className={`${styles.page} ${styles.stack}`}>
      <section className={styles.card}>
        <h2>Consultation</h2>
        <div className={styles.cardBody}>
          {loading ? (
            <p className={styles.muted}>Loading consultation…</p>
          ) : (
            appointment && (
              <>
                <div className={styles.itemHead}>
                  <strong>{dateTime(scheduledAt)}</strong>
                  <span className={styles.status}>
                    {status || "Status unavailable"}
                  </span>
                </div>
                {value(appointment.reason) && (
                  <p className={styles.muted}>Reason: {value(appointment.reason)}</p>
                )}
                {value(appointment.appointmentNumber) && (
                  <p className={styles.muted}>
                    Appointment: {value(appointment.appointmentNumber)}
                  </p>
                )}
                {value(facility.name) && (
                  <p className={styles.muted}>
                    {value(facility.name)}
                    {value(facility.address) ? ` · ${value(facility.address)}` : ""}
                  </p>
                )}
                <p className={styles.muted}>
                  Your camera and microphone are used only after you join. The backend
                  controls when a call token can be issued.
                </p>
                {!joined && (
                  <button
                    className={styles.button}
                    disabled={!canJoin || joining}
                    onClick={() => void join()}
                    type="button"
                  >
                    {joining ? "Joining…" : "Join video consultation"}
                  </button>
                )}
                {joined && (
                  <button
                    className={styles.dangerButton}
                    onClick={() => void leave()}
                    type="button"
                  >
                    Leave call
                  </button>
                )}
                {!canJoin && (
                  <p className={styles.muted}>
                    The call is available after the practitioner accepts the booking.
                  </p>
                )}
                <div className={videoStyles.videos} hidden={!joined}>
                  <div>
                    <span>Your video</span>
                    <div className={videoStyles.video} ref={localRef} />
                  </div>
                  <div>
                    <span>Practitioner or patient</span>
                    <div className={videoStyles.video} ref={remoteRef} />
                  </div>
                </div>
              </>
            )
          )}
        </div>
      </section>
      {role === "practitioner" && canJoin && (
        <section className={styles.card}>
          <h2>Write a prescription</h2>
          <div className={styles.cardBody}>
            <form className={styles.form} onSubmit={prescribe}>
              <label className={styles.field}>
                Diagnosis
                <textarea
                  maxLength={2000}
                  onChange={(event) => setDiagnosis(event.target.value)}
                  required
                  value={diagnosis}
                />
              </label>
              {medicines.map((medicine, index) => (
                <div className={videoStyles.medicine} key={index}>
                  <strong>Medication {index + 1}</strong>
                  {(["name", "dosage", "frequency", "duration", "notes"] as const).map(
                    (key) => (
                      <label className={styles.field} key={key}>
                        {key[0].toUpperCase() + key.slice(1)}
                        <input
                          maxLength={200}
                          onChange={(event) =>
                            editMedicine(index, key, event.target.value)
                          }
                          required={key !== "notes"}
                          value={medicine[key]}
                        />
                      </label>
                    ),
                  )}
                  {medicines.length > 1 && (
                    <button
                      className={styles.dangerButton}
                      onClick={() =>
                        setMedicines((current) =>
                          current.filter((_, position) => position !== index),
                        )
                      }
                      type="button"
                    >
                      Remove medication
                    </button>
                  )}
                </div>
              ))}
              <button
                className={styles.secondaryButton}
                onClick={() => setMedicines((current) => [...current, emptyMedicine()])}
                type="button"
              >
                Add medication
              </button>
              <label className={styles.field}>
                Additional notes
                <textarea
                  maxLength={2000}
                  onChange={(event) => setNotes(event.target.value)}
                  value={notes}
                />
              </label>
              <button className={styles.button} disabled={saving} type="submit">
                {saving ? "Saving…" : "Save prescription"}
              </button>
            </form>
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
          {notice}
        </p>
      )}
    </div>
  );
}
