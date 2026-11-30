"use client";

import { useState, type FormEvent } from "react";
import { useClearFormOnLeave } from "@/features/auth/use-clear-form-on-leave";
import { medicalRecordTypes } from "@/features/patient-profile/medical-record-types";
import styles from "./live-add-form.module.css";

type Kind = "medical" | "vitals" | "hospitals";

export function LiveAddForm({ kind, onSaved }: { kind: Kind; onSaved: () => void }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const { formRef, clearForm } = useClearFormOnLeave();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    const form = new FormData(element);
    const medical = kind === "medical";
    const body =
      kind === "vitals"
        ? {
            ...Object.fromEntries(
              [
                "heartRate",
                "temperature",
                "respiratoryRate",
                "oxygenSaturation",
                "bloodSugar",
                "weight",
                "height",
              ]
                .filter((field) => String(form.get(field) ?? "").trim() !== "")
                .map((field) => [field, Number(form.get(field))]),
            ),
            ...(String(form.get("bloodPressure") ?? "").trim()
              ? { bloodPressure: String(form.get("bloodPressure")).trim() }
              : {}),
            notes: String(form.get("notes") ?? "").trim(),
          }
        : medical
          ? {
              title: String(form.get("title")).trim(),
              description: String(form.get("description")).trim(),
              recordType: String(form.get("recordType")).trim(),
              recordDate: String(form.get("recordDate")),
              doctorName: String(form.get("doctorName")).trim(),
            }
          : {
              hospital: {
                name: String(form.get("hospitalName")).trim(),
                address: String(form.get("hospitalAddress")).trim(),
                phone: String(form.get("hospitalPhone")).trim(),
                facilityType: String(form.get("facilityType")),
              },
              visitDate: String(form.get("visitDate")),
              reason: String(form.get("reason")).trim(),
              doctorName: String(form.get("doctorName")).trim(),
            };
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(
        `/api/patient/${medical ? "medical-records" : kind === "vitals" ? "vitals" : "hospital-visits"}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        },
      );
      const payload: unknown = await response.json();
      const data =
        payload && typeof payload === "object"
          ? (payload as Record<string, unknown>)
          : {};
      if (!response.ok || data.success === false)
        throw new Error(
          typeof data.message === "string" ? data.message : "Unable to save.",
        );
      setMessage("Saved.");
      clearForm();
      onSaved();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to save.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <details className={styles.details}>
      <summary>Add more</summary>
      <form autoComplete="off" onSubmit={submit} ref={formRef}>
        {kind === "vitals" ? (
          <>
            <p className={styles.note}>
              Enter the readings you have. At least one measurement is required.
            </p>
            <label>
              Heart rate (bpm)
              <input name="heartRate" type="number" min="1" max="250" step="1" />
            </label>
            <label>
              Blood pressure (mm Hg)
              <input
                name="bloodPressure"
                placeholder="118/78"
                inputMode="numeric"
                pattern="[0-9]{2,3}/[0-9]{2,3}"
                title="Enter systolic/diastolic, for example 118/78"
              />
            </label>
            <label>
              Temperature (°C)
              <input name="temperature" type="number" min="1" max="50" step="0.01" />
            </label>
            <label>
              Respiratory rate (breaths/min)
              <input name="respiratoryRate" type="number" min="1" max="100" step="1" />
            </label>
            <label>
              Oxygen saturation (%)
              <input name="oxygenSaturation" type="number" min="1" max="100" step="1" />
            </label>
            <label>
              Blood sugar (mg/dL)
              <input name="bloodSugar" type="number" min="1" max="1000" step="0.01" />
            </label>
            <label>
              Weight (kg)
              <input name="weight" type="number" min="1" max="1000" step="0.01" />
            </label>
            <label>
              Height (cm)
              <input name="height" type="number" min="1" max="300" step="0.01" />
            </label>
            <label>
              Notes
              <textarea name="notes" maxLength={1000} rows={2} />
            </label>
          </>
        ) : kind === "medical" ? (
          <>
            <label>
              Record title
              <input name="title" required />
            </label>
            <label>
              Description
              <textarea name="description" rows={2} />
            </label>
            <label>
              Record type
              <select defaultValue="" name="recordType" required>
                <option disabled value="">
                  Select record type
                </option>
                {medicalRecordTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Record date
              <input name="recordDate" required type="date" />
            </label>
          </>
        ) : (
          <>
            <label>
              Hospital name
              <input name="hospitalName" required />
            </label>
            <label>
              Hospital address
              <input name="hospitalAddress" required />
            </label>
            <label>
              Hospital phone
              <input name="hospitalPhone" type="tel" />
            </label>
            <label>
              Facility type
              <select name="facilityType">
                <option value="HOSPITAL">Hospital</option>
                <option value="CLINIC">Clinic</option>
                <option value="SPECIALIST_CENTER">Specialist center</option>
              </select>
            </label>
            <label>
              Visit date
              <input name="visitDate" required type="date" />
            </label>
            <label>
              Reason for visit
              <input name="reason" />
            </label>
          </>
        )}
        {kind !== "vitals" && (
          <label>
            Doctor name
            <input name="doctorName" />
          </label>
        )}
        <button disabled={busy} type="submit">
          {busy ? "Saving…" : "Save"}
        </button>
        {message && <p role="status">{message}</p>}
      </form>
    </details>
  );
}
