"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

import { sendAuthRequest, type AuthAction } from "@/features/auth/api";
import { useClearFormOnLeave } from "@/features/auth/use-clear-form-on-leave";
import styles from "./account-action-form.module.css";

type Action = Extract<
  AuthAction,
  "verify" | "resend" | "forgot-password" | "reset-password"
>;

const details: Record<Action, { title: string; button: string; success: string }> = {
  verify: {
    title: "Verify account",
    button: "Verify account",
    success: "Verification request sent.",
  },
  resend: {
    title: "Resend verification",
    button: "Resend email",
    success: "If this account exists, a new verification email will be sent.",
  },
  "forgot-password": {
    title: "Forgot password",
    button: "Send reset link",
    success: "If this account exists, a password reset email will be sent.",
  },
  "reset-password": {
    title: "Reset password",
    button: "Reset password",
    success: "Password reset request completed. You can try signing in.",
  },
};

export function AccountActionForm({
  action,
  initialEmail = "",
}: {
  action: Action;
  initialEmail?: string;
  initialToken?: string;
}) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [completed, setCompleted] = useState(false);
  const { formRef, clearForm } = useClearFormOnLeave();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    setBusy(true);
    setMessage("");
    try {
      await sendAuthRequest("resend", { email });
      clearForm();
      setCompleted(true);
      setMessage(details[action].success);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (action !== "resend") {
    return (
      <main className={styles.page}>
        <Link className={styles.home} href="/">
          ← Home
        </Link>
        <section className={styles.card}>
          <h1>{details[action].title}</h1>
          <p>
            This option is temporarily unavailable while the backend team completes its
            endpoint.
          </p>
          <Link href="/sign-in">Return to sign in</Link>
        </section>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <Link className={styles.home} href="/">
        ← Home
      </Link>
      <section className={styles.card}>
        <h1>{details[action].title}</h1>
        <p>Enter the details associated with your UniHealth account.</p>
        {!completed && (
          <form autoComplete="off" onSubmit={handleSubmit} ref={formRef}>
            <label>
              Email address
              <input
                autoComplete="email"
                defaultValue={initialEmail}
                name="email"
                required
                type="email"
              />
            </label>
            <button disabled={busy} type="submit">
              {busy ? "Please wait…" : details[action].button}
            </button>
          </form>
        )}
        {message && (
          <p className={styles.message} role="status">
            {message}
          </p>
        )}
        {completed && <Link href="/sign-in">Return to sign in</Link>}
        <div className={styles.links}>
          <Link href="/resend-verification">Resend verification</Link>
        </div>
      </section>
    </main>
  );
}
