"use client";

import { useState, type FormEvent } from "react";
import { useClearFormOnLeave } from "@/features/auth/use-clear-form-on-leave";

import styles from "./contact-form.module.css";

export function ContactForm() {
  const [message, setMessage] = useState("");
  const { formRef, clearForm } = useClearFormOnLeave();
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearForm();
    setMessage("Contact submission is not connected. Your message was not sent.");
  }
  return (
    <form
      autoComplete="off"
      className={styles.form}
      onSubmit={handleSubmit}
      ref={formRef}
    >
      <label>
        Name
        <input autoComplete="name" required />
      </label>
      <label>
        Email
        <input autoComplete="email" required type="email" />
      </label>
      <label>
        Message
        <textarea required rows={5} />
      </label>
      <button type="submit">Send message</button>
      {message && <p role="status">{message}</p>}
    </form>
  );
}
