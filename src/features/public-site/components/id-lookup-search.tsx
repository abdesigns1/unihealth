"use client";

import { FormEvent, useState } from "react";
import { Search } from "lucide-react";

import styles from "./id-lookup-search.module.css";

export function IdLookupSearch() {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("ID lookup is not available yet. Your phone number was not submitted.");
  }

  return (
    <div className={styles.container}>
      <form className={styles.search} onSubmit={handleSubmit} role="search">
        <label className={styles.visuallyHidden} htmlFor="patient-id-phone">
          Phone number for UniHealth ID lookup
        </label>
        <input
          autoComplete="tel"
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
    </div>
  );
}
