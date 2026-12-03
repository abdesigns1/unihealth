"use client";

import { usePatientData } from "@/features/patient-profile/use-patient-data";
import { PatientAccessCode } from "@/features/consent/components/patient-access-code";
import { AccessRequestsScreen } from "@/features/care/components/access-requests-screen";
import { LiveDocumentUpload } from "./live-document-upload";
import { PatientAvatar } from "./patient-avatar";
import styles from "./profile-screen.module.css";

type PatientProfile = {
  patientId?: string;
  accessCode?: string;
  dateOfBirth?: string;
  address?: string;
  bloodGroup?: string;
  allergies?: string[];
  healthConditions?: string[];
  weight?: number;
  height?: number;
  user?: {
    fullName?: string;
    phone?: string;
    avatar?: string | null;
    patientProfile?: { patientId?: string; accessCode?: string };
  };
};

function display(value: unknown) {
  if (Array.isArray(value)) return value.length ? value.join(", ") : "None recorded";
  if (typeof value === "number") return String(value);
  return typeof value === "string" && value.trim() ? value : "Not recorded";
}

export function LiveProfileScreen() {
  const { data, error, loading } = usePatientData<PatientProfile>("profile");
  if (loading) return <p role="status">Loading your profile…</p>;
  if (error || !data)
    return <p role="alert">{error || "Profile data is unavailable."}</p>;
  return (
    <>
      <div className={styles.requestSection}>
        <AccessRequestsScreen role="patient" />
      </div>
      <div className={styles.page}>
        <section className={styles.profilePanel}>
          <h1 className={styles.panelTitle}>Personal Information</h1>
          <div className={styles.personalContent}>
            <div className={styles.portraitColumn}>
              <PatientAvatar
                avatar={data.user?.avatar}
                className={styles.largeAvatar}
                size={180}
              />
            </div>
            <div className={styles.detailsColumn}>
              <dl className={styles.details}>
                <div>
                  <dt>Name:</dt>
                  <dd>{display(data.user?.fullName)}</dd>
                </div>
                <div>
                  <dt>Patient ID:</dt>
                  <dd>{display(data.patientId)}</dd>
                </div>
                <div>
                  <dt>Date of Birth:</dt>
                  <dd>
                    {data.dateOfBirth
                      ? new Date(data.dateOfBirth).toLocaleDateString()
                      : "Not recorded"}
                  </dd>
                </div>
                <div>
                  <dt>Phone number:</dt>
                  <dd>{display(data.user?.phone)}</dd>
                </div>
                <div>
                  <dt>House Address:</dt>
                  <dd>{display(data.address)}</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>
        <PatientAccessCode
          patientId={data.patientId || data.user?.patientProfile?.patientId}
          accessCode={data.accessCode || data.user?.patientProfile?.accessCode}
        />
        <section className={styles.infoPanel}>
          <h2 className={styles.panelTitle}>Health Details</h2>
          <dl className={styles.healthDetails}>
            <div>
              <dt>Blood Group:</dt>
              <dd>{display(data.bloodGroup)}</dd>
            </div>
            <div>
              <dt>Weight:</dt>
              <dd>{data.weight == null ? "Not recorded" : `${data.weight} kg`}</dd>
            </div>
            <div>
              <dt>Height:</dt>
              <dd>{data.height == null ? "Not recorded" : `${data.height} cm`}</dd>
            </div>
            <div>
              <dt>Allergies:</dt>
              <dd>{display(data.allergies)}</dd>
            </div>
            <div>
              <dt>Conditions:</dt>
              <dd>{display(data.healthConditions)}</dd>
            </div>
          </dl>
        </section>
        <LiveDocumentUpload />
      </div>
    </>
  );
}
