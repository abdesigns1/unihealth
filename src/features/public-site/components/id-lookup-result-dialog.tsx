"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import { demoPatient } from "@/mocks/unihealth-demo";

import styles from "./id-lookup-result-dialog.module.css";

export function IdLookupResultDialog({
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
      <button
        aria-label="Close ID lookup result"
        className={styles.close}
        onClick={onClose}
        type="button"
      >
        ×
      </button>
      <h2>Login ID found</h2>
      <strong>{demoPatient.id}</strong>
      <p>
        <Link href="/sign-in?role=patient">Sign in</Link> to access dashboard
      </p>
      <small>Fictional demo result. Live ID lookup is not connected.</small>
    </dialog>
  );
}
