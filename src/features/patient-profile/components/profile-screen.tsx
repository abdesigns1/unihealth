"use client";

import { CircleUserRound } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { demoPatient } from "@/mocks/unihealth-demo";
import { PersonalDataDialog } from "./personal-data-dialog";
import { LiveProfileScreen } from "./live-profile-screen";
import styles from "./profile-screen.module.css";

export function ProfileScreen({ connected }: { connected: boolean }) {
  return connected ? <LiveProfileScreen /> : <DemoProfileScreen />;
}

function DemoProfileScreen() {
  const [isEditing, setIsEditing] = useState(false);
  const [notice, setNotice] = useState("");

  return (
    <div className={styles.page}>
      <section className={styles.profilePanel}>
        <h1 className={styles.panelTitle}>Personal Information</h1>
        <div className={styles.personalContent}>
          <div className={styles.portraitColumn}>
            <CircleUserRound
              aria-hidden="true"
              className={styles.largeAvatar}
              strokeWidth={1.1}
            />
          </div>
          <div className={styles.detailsColumn}>
            <dl className={styles.details}>
              <div>
                <dt>Name:</dt>
                <dd>{demoPatient.name}</dd>
              </div>
              <div>
                <dt>Date of Birth:</dt>
                <dd>{demoPatient.dateOfBirth}</dd>
              </div>
              <div>
                <dt>Phone number:</dt>
                <dd>070•••5878</dd>
              </div>
              <div>
                <dt>House Address:</dt>
                <dd>{demoPatient.address}</dd>
              </div>
            </dl>
            <button onClick={() => setIsEditing(true)} type="button">
              Edit details
            </button>
          </div>
        </div>
      </section>

      <div className={styles.lowerGrid}>
        <section className={styles.infoPanel}>
          <h2 className={styles.panelTitle}>Health Details</h2>
          <dl className={styles.healthDetails}>
            <div>
              <dt>Blood Group:</dt>
              <dd>{demoPatient.bloodGroup}</dd>
            </div>
            <div>
              <dt>Weight:</dt>
              <dd>{demoPatient.weight}</dd>
            </div>
            <div>
              <dt>Height:</dt>
              <dd>{demoPatient.height}</dd>
            </div>
            <div>
              <dt>Allergies:</dt>
              <dd>{demoPatient.allergies.join(", ")}</dd>
            </div>
            <div>
              <dt>Conditions:</dt>
              <dd>{demoPatient.conditions.join(", ")}</dd>
            </div>
          </dl>
          <button onClick={() => setIsEditing(true)} type="button">
            Edit details
          </button>
        </section>
        <section className={styles.infoPanel}>
          <h2 className={styles.panelTitle}>Upload Documents</h2>
          <div className={styles.uploadArea}>
            <p>Uploaded documents will appear here.</p>
            <p>JPEG, PNG, or PDF</p>
            <button
              onClick={() =>
                setNotice(
                  "Document upload requires secure backend storage and is not available in this demo.",
                )
              }
              type="button"
            >
              Click to Upload
            </button>
          </div>
        </section>
      </div>
      <Link className={styles.accessLink} href="/patient/share">
        Generate Access Code
      </Link>
      {notice && (
        <p className={styles.notice} role="status">
          {notice}
        </p>
      )}
      <PersonalDataDialog onClose={() => setIsEditing(false)} open={isEditing} />
    </div>
  );
}
