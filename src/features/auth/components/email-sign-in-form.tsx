"use client";

import { FormEvent, useState } from "react";

import styles from "./email-sign-in-form.module.css";

type EmailSignInFormProps = {
  onBack: () => void;
};

export function EmailSignInForm({ onBack }: EmailSignInFormProps) {
  const [message, setMessage] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("Email sign-in is not available yet. Your details were not sent.");
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <label className={styles.label} htmlFor="sign-in-email">
        Email address
      </label>
      <input
        autoComplete="email"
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
        autoComplete="current-password"
        className={styles.input}
        id="sign-in-password"
        name="password"
        required
        type="password"
      />
      <button className={styles.submit} type="submit">
        Log in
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
