"use client";

import { useState } from "react";

import { DashboardPanel } from "@/components/layouts/dashboard-panel";
import { demoHospitalsVisited, demoPatient } from "@/mocks/unihealth-demo";
import { LiveGrantScreen } from "./live-grant-screen";

import styles from "./share-access-screen.module.css";

export function ShareAccessScreen({
  connected,
  grantEnabled = false,
}: {
  connected: boolean;
  grantEnabled?: boolean;
}) {
  const [facility, setFacility] = useState("");
  const [notice, setNotice] = useState("");

  if (connected) return <LiveGrantScreen enabled={grantEnabled} />;

  return (
    <div>
      <DashboardPanel
        footer={
          <button
            className={styles.addButton}
            onClick={() =>
              setNotice("Facility search will be available with the backend directory.")
            }
            type="button"
          >
            Add more
          </button>
        }
        title="Share Patient ID and Access Code"
      >
        <div className={styles.facilityRow}>
          <label htmlFor="share-facility">Choose facility</label>
          <select
            id="share-facility"
            onChange={(event) => {
              setFacility(event.target.value);
              setNotice("");
            }}
            value={facility}
          >
            <option value="">Select a hospital</option>
            {demoHospitalsVisited.map((hospital) => (
              <option key={hospital.id} value={hospital.id}>
                {hospital.name}
              </option>
            ))}
          </select>
        </div>
      </DashboardPanel>
      <div className={styles.accessActions}>
        <p>
          Patient ID: <strong>{demoPatient.id}</strong>
        </p>
        <button
          onClick={() =>
            setNotice(
              facility
                ? "Access codes require backend consent and expiry controls. No code was created."
                : "Choose a facility first. No access code was created.",
            )
          }
          type="button"
        >
          Generate Access Code
        </button>
      </div>
      {notice && (
        <p className={styles.notice} role="status">
          {notice}
        </p>
      )}
    </div>
  );
}
