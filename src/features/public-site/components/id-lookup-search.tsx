"use client";

import { FormEvent, useEffect, useState } from "react";
import { Search } from "lucide-react";
import { demoPatient } from "@/mocks/unihealth-demo";
import { IdLookupResultDialog } from "./id-lookup-result-dialog";

import styles from "./id-lookup-search.module.css";

export function IdLookupSearch({ connected }: { connected: boolean }) {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [message, setMessage] = useState("");
  const [resultOpen, setResultOpen] = useState(false);

  useEffect(() => {
    const clear = () => {
      setPhoneNumber("");
      setResultOpen(false);
    };
    const clearRestoredPage = (event: PageTransitionEvent) => {
      if (event.persisted) clear();
    };
    window.addEventListener("pagehide", clear);
    window.addEventListener("pageshow", clearRestoredPage);
    return () => {
      window.removeEventListener("pagehide", clear);
      window.removeEventListener("pageshow", clearRestoredPage);
    };
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (connected) {
      setMessage(
        "Patient ID recovery requires a verified phone ownership flow. The deployed API does not provide this endpoint yet.",
      );
      return;
    }
    if (phoneNumber.replace(/\D/g, "") === demoPatient.phone) {
      setPhoneNumber("");
      setResultOpen(true);
      return;
    }
    setMessage(
      `Live ID lookup is not connected. Enter ${demoPatient.phone} to preview a fictional result. Your number was not submitted.`,
    );
  }

  return (
    <div className={styles.container}>
      <form
        autoComplete="off"
        className={styles.search}
        onSubmit={handleSubmit}
        role="search"
      >
        <label className={styles.visuallyHidden} htmlFor="patient-id-phone">
          Phone number for UniHealth ID lookup
        </label>
        <input
          autoComplete="off"
          className={styles.input}
          id="patient-id-phone"
          inputMode="tel"
          maxLength={20}
          onChange={(event) => {
            setPhoneNumber(event.target.value);
            setMessage("");
          }}
          placeholder="Search ID with phone number"
          required
          type="tel"
          value={phoneNumber}
        />
        <button
          aria-label="Search for UniHealth ID"
          className={styles.submit}
          type="submit"
        >
          <Search aria-hidden="true" size={21} strokeWidth={2} />
        </button>
      </form>
      {message && (
        <p className={styles.message} role="status">
          {message}
        </p>
      )}
      <IdLookupResultDialog onClose={() => setResultOpen(false)} open={resultOpen} />
    </div>
  );
}
