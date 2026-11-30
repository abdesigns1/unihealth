"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { sendAuthRequest } from "@/features/auth/api";
import { useClearFormOnLeave } from "@/features/auth/use-clear-form-on-leave";

import styles from "@/features/auth/components/registration-form.module.css";

export function HospitalRegistrationForm() {
  const [notice, setNotice] = useState("");
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);
  const { formRef, clearForm } = useClearFormOnLeave();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (form.get("password") !== form.get("confirmPassword")) {
      setNotice("Passwords do not match.");
      return;
    }
    setBusy(true);
    setNotice("");
    try {
      await sendAuthRequest("register", {
        role: "MEDICAL_PERSONNEL",
        email: String(form.get("email")).trim(),
        password: String(form.get("password")),
        fullName: String(form.get("fullName")).trim(),
        phone: String(form.get("phone")).trim(),
        hospitalName: String(form.get("hospitalName")).trim(),
        dateOfIncorporation: String(form.get("dateOfIncorporation")),
        facilityType: String(form.get("facilityType")),
        hospitalAddress: String(form.get("hospitalAddress")).trim(),
        branches: String(form.get("branches") ?? "")
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        workHours: Object.fromEntries(
          ["monday", "tuesday", "wednesday", "thursday", "friday"]
            .map((day) => [day, String(form.get(day) ?? "").trim()])
            .filter(([, hours]) => hours),
        ),
        licenseNumber: String(form.get("licenseNumber")).trim(),
      });
      clearForm();
      setSuccess(true);
      setNotice(
        "Registration submitted. Check your email for verification instructions.",
      );
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Registration failed.");
    } finally {
      setBusy(false);
    }
  }

  if (success) {
    return (
      <div className={styles.form} role="status">
        <p>{notice}</p>
        <p>
          <Link href="/resend-verification">Resend verification</Link>
        </p>
        <p>
          <Link href="/sign-in?role=personnel">Go to sign in</Link>
        </p>
      </div>
    );
  }

  return (
    <form
      autoComplete="off"
      className={styles.form}
      onSubmit={handleSubmit}
      ref={formRef}
    >
      <label>
        Hospital or facility name
        <input autoComplete="off" name="hospitalName" required />
      </label>
      <div className={styles.columns}>
        <label>
          License number
          <input name="licenseNumber" required />
        </label>
        <label>
          Facility type
          <select defaultValue="" name="facilityType" required>
            <option value="" disabled>
              Select type
            </option>
            <option value="HOSPITAL">Hospital</option>
            <option value="CLINIC">Clinic</option>
            <option value="HEALTH_CENTER">Health center</option>
          </select>
        </label>
      </div>
      <label>
        Facility address
        <textarea autoComplete="off" name="hospitalAddress" required rows={3} />
      </label>
      <div className={styles.columns}>
        <label>
          Full name of personnel
          <input autoComplete="off" name="fullName" required />
        </label>
        <label>
          Date of incorporation
          <input name="dateOfIncorporation" required type="date" />
        </label>
      </div>
      <div className={styles.columns}>
        <label>
          Contact email
          <input autoComplete="off" name="email" required type="email" />
        </label>
        <label>
          Contact phone
          <input autoComplete="off" name="phone" required type="tel" />
        </label>
      </div>
      <div className={styles.columns}>
        <label>
          Password
          <input
            autoComplete="off"
            minLength={8}
            name="password"
            required
            type="password"
          />
        </label>
        <label>
          Confirm password
          <input
            autoComplete="off"
            minLength={8}
            name="confirmPassword"
            required
            type="password"
          />
        </label>
      </div>
      <label>
        Branches <span className={styles.hint}>Separate locations with commas</span>
        <input name="branches" />
      </label>
      <div className={styles.columns}>
        <label>
          Monday hours
          <input name="monday" placeholder="08:00-17:00" />
        </label>
        <label>
          Tuesday hours
          <input name="tuesday" placeholder="08:00-17:00" />
        </label>
        <label>
          Wednesday hours
          <input name="wednesday" placeholder="08:00-17:00" />
        </label>
        <label>
          Thursday hours
          <input name="thursday" placeholder="08:00-17:00" />
        </label>
        <label>
          Friday hours
          <input name="friday" placeholder="08:00-17:00" />
        </label>
      </div>
      <button disabled={busy} type="submit">
        {busy ? "Submitting…" : "Submit registration"}
      </button>
      {notice && <p role="status">{notice}</p>}
    </form>
  );
}
