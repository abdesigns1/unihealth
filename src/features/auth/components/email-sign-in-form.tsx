"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

import { sendAuthRequest } from "@/features/auth/api";
import { useClearFormOnLeave } from "@/features/auth/use-clear-form-on-leave";
import type { AuthRole } from "@/features/auth/types";

import styles from "./email-sign-in-form.module.css";

type EmailSignInFormProps = {
  onBack: () => void;
  role: AuthRole;
};

export function EmailSignInForm({ onBack, role }: EmailSignInFormProps) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const { formRef, clearForm } = useClearFormOnLeave();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setMessage("");
    try {
      const result = await sendAuthRequest("login", {
        email: String(form.get("email")).trim(),
        password: String(form.get("password")),
      });
      clearForm();
      const accountRole = result.role;
      if (accountRole !== (role === "patient" ? "USER" : "MEDICAL_PERSONNEL")) {
        await sendAuthRequest("logout");
        setMessage(
          "This account has a different role. Choose the correct account type to continue.",
        );
        return;
      }
      router.push(role === "patient" ? "/patient" : "/hospital");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Sign in failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      autoComplete="off"
      className={styles.form}
      onSubmit={handleSubmit}
      ref={formRef}
    >
      <label className={styles.label} htmlFor="sign-in-email">
        Email address
      </label>
      <input
        autoComplete="off"
        className={styles.input}
        id="sign-in-email"
        name="email"
        required
        type="email"
      />
      <label className={styles.label} htmlFor="sign-in-password">
        Password
      </label>
      <input
        autoComplete="off"
        className={styles.input}
        id="sign-in-password"
        name="password"
        required
        type="password"
      />
      <button className={styles.submit} disabled={busy} type="submit">
        {busy ? "Signing in…" : "Log in"}
      </button>
      <button className={styles.back} onClick={onBack} type="button">
        Other sign-in options
      </button>
      {message && (
        <p className={styles.message} role="status">
          {message}
        </p>
      )}
    </form>
  );
}
