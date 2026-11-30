"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useClearFormOnLeave } from "@/features/auth/use-clear-form-on-leave";

import styles from "./personal-data-dialog.module.css";

export function PersonalDataDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog className={styles.dialog} onClose={onClose} ref={dialogRef}>
      <div className={styles.header}>
        <h2>User Personal Data</h2>
        <button aria-label="Close personal data form" onClick={onClose} type="button">
          ×
        </button>
      </div>
      {open && <PersonalDataForm />}
    </dialog>
  );
}

export function PersonalDataForm() {
  const [message, setMessage] = useState("");
  const { formRef, clearForm } = useClearFormOnLeave();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearForm();
    setMessage("Demo only. Your details were not saved or sent.");
  }

  return (
    <form
      autoComplete="off"
      className={styles.form}
      onSubmit={handleSubmit}
      ref={formRef}
    >
      <div className={styles.nameRow}>
        <span>Full name</span>
        <input aria-label="Surname" placeholder="Surname" required />
        <input aria-label="First name" placeholder="Name" required />
        <input aria-label="Other name" placeholder="Other name" />
      </div>
      <div className={styles.twoColumns}>
        <label>
          Date of Birth <input aria-label="Date of Birth" required type="date" />
        </label>
        <label>
          Gender{" "}
          <select aria-label="Gender" defaultValue="">
            <option value="" disabled>
              Select gender
            </option>
            <option>Female</option>
            <option>Male</option>
            <option>Prefer not to say</option>
          </select>
        </label>
      </div>
      <label className={styles.address}>
        House Address <textarea aria-label="House Address" rows={2} />
      </label>
      <div className={styles.twoColumns}>
        <label>
          Marital Status{" "}
          <select aria-label="Marital Status" defaultValue="">
            <option value="" disabled>
              Select status
            </option>
            <option>Single</option>
            <option>Married</option>
            <option>Other</option>
          </select>
        </label>
        <label>
          Blood Group{" "}
          <select aria-label="Blood Group" defaultValue="">
            <option value="" disabled>
              Select group
            </option>
            {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((group) => (
              <option key={group}>{group}</option>
            ))}
          </select>
        </label>
      </div>
      <label>
        Allergies <input aria-label="Allergies" />
      </label>
      <label>
        Health Conditions <input aria-label="Health Conditions" />
      </label>
      <label>
        Recent Medical Tests <input aria-label="Recent Medical Tests" />
      </label>
      <label>
        Medications <input aria-label="Medications" />
      </label>
      <button className={styles.submit} type="submit">
        Submit
      </button>
      {message && <p role="status">{message}</p>}
    </form>
  );
}
