"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

import { sendAuthRequest } from "@/features/auth/api";
import { useClearFormOnLeave } from "@/features/auth/use-clear-form-on-leave";
import styles from "./registration-form.module.css";

const bloodGroups = [
  ["O+", "O_POSITIVE"],
  ["O-", "O_NEGATIVE"],
  ["A+", "A_POSITIVE"],
  ["A-", "A_NEGATIVE"],
  ["B+", "B_POSITIVE"],
  ["B-", "B_NEGATIVE"],
  ["AB+", "AB_POSITIVE"],
  ["AB-", "AB_NEGATIVE"],
];

const list = (value: FormDataEntryValue | null) =>
  String(value ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

export function PatientRegistrationForm() {
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);
  const { formRef, clearForm } = useClearFormOnLeave();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (form.get("password") !== form.get("confirmPassword")) {
      setMessage("Passwords do not match.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      await sendAuthRequest("register", {
        role: "USER",
        email: String(form.get("email")).trim(),
        password: String(form.get("password")),
        fullName: String(form.get("fullName")).trim(),
        phone: String(form.get("phone")).trim(),
        dateOfBirth: String(form.get("dateOfBirth")),
        gender: String(form.get("gender")),
        address: String(form.get("address")).trim(),
        maritalStatus: String(form.get("maritalStatus")),
        bloodGroup: String(form.get("bloodGroup")),
        allergies: list(form.get("allergies")),
        healthConditions: list(form.get("healthConditions")),
        recentMedicalTests: list(form.get("recentMedicalTests")),
        medications: list(form.get("medications")),
        weight: Number(form.get("weight")),
        height: Number(form.get("height")),
      });
      clearForm();
      setSuccess(true);
      setMessage(
        "Registration submitted. Check your email for the verification instructions.",
      );
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Registration failed.");
    } finally {
      setBusy(false);
    }
  }

  if (success) {
    return (
      <div className={styles.form} role="status">
        <p>{message}</p>
        <p>
          <Link href="/resend-verification">Resend verification</Link>
        </p>
        <p>
          <Link href="/sign-in?role=patient">Go to sign in</Link>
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
      <div className={styles.columns}>
        <label>
          Full name
          <input autoComplete="off" name="fullName" required />
        </label>
        <label>
          Phone number
          <input autoComplete="off" name="phone" required type="tel" />
        </label>
      </div>
      <div className={styles.columns}>
        <label>
          Email address
          <input autoComplete="off" name="email" required type="email" />
        </label>
        <label>
          Date of birth
          <input name="dateOfBirth" required type="date" />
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
      <div className={styles.columns}>
        <label>
          Gender
          <select defaultValue="" name="gender" required>
            <option disabled value="">
              Select gender
            </option>
            <option value="FEMALE">Female</option>
            <option value="MALE">Male</option>
          </select>
        </label>
        <label>
          Marital status
          <select defaultValue="" name="maritalStatus" required>
            <option disabled value="">
              Select status
            </option>
            <option value="SINGLE">Single</option>
            <option value="MARRIED">Married</option>
          </select>
        </label>
      </div>
      <label>
        Address
        <textarea autoComplete="off" name="address" required rows={2} />
      </label>
      <div className={styles.columns}>
        <label>
          Blood group
          <select defaultValue="" name="bloodGroup" required>
            <option disabled value="">
              Select blood group
            </option>
            {bloodGroups.map(([label, value]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Weight (kg)
          <input min="1" name="weight" required type="number" />
        </label>
      </div>
      <label>
        Height (cm)
        <input min="1" name="height" required type="number" />
      </label>
      <label>
        Allergies{" "}
        <span className={styles.hint}>Separate multiple items with commas</span>
        <input name="allergies" />
      </label>
      <label>
        Health conditions
        <input name="healthConditions" />
      </label>
      <label>
        Recent medical tests
        <input name="recentMedicalTests" />
      </label>
      <label>
        Medications
        <input name="medications" />
      </label>
      <button disabled={busy} type="submit">
        {busy ? "Submitting…" : "Create patient account"}
      </button>
      {message && <p role="status">{message}</p>}
    </form>
  );
}
