"use client";

import { useEffect, useState } from "react";

import { DashboardPanel } from "@/components/layouts/dashboard-panel";

import styles from "./hospital-profile-screen.module.css";

type Data = Record<string, unknown>;

type Profile = {
  practitionerId: string;
  fullName: string;
  email: string;
  phone: string;
  hospitalName: string;
  facilityType: string;
  licenseNumber: string;
  verificationStatus: string;
  hospitalAddress: string;
  dateOfIncorporation: string;
  branches: string[];
  workHours: [string, string][];
};

function object(value: unknown): Data {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Data)
    : {};
}

function text(value: unknown) {
  return typeof value === "string" || typeof value === "number"
    ? String(value).trim()
    : "";
}

function first(...values: unknown[]) {
  return values.map(text).find(Boolean) || "";
}

function profileFromResponse(payload: unknown): Profile {
  const envelope = object(payload);
  const data = object(envelope.data ?? payload);
  const rootUser = object(data.user);
  const personnel = object(
    data.medicalPersonnelProfile ??
      rootUser.medicalPersonnelProfile ??
      data.personnelProfile ??
      data.medicalPersonnel ??
      data.profile,
  );
  const user = Object.keys(rootUser).length ? rootUser : object(personnel.user ?? data);
  const hospital = object(personnel.hospital ?? data.hospital ?? data.hospitalProfile);
  const facility = Object.keys(personnel).length ? personnel : data;
  const branches = facility.branches ?? hospital.branches;
  const hours = object(facility.workHours ?? hospital.workHours);
  return {
    practitionerId: first(
      user.id,
      facility.userId,
      personnel.userId,
      personnel.id,
      personnel.medicalPersonnelId,
      data.medicalPersonnelId,
      data.id,
      envelope.sessionUserId,
    ),
    fullName: first(user.fullName, data.fullName, personnel.fullName),
    email: first(user.email, data.email),
    phone: first(user.phone, data.phone),
    hospitalName: first(
      facility.hospitalName,
      hospital.name,
      hospital.hospitalName,
      data.hospitalName,
      data.name,
    ),
    facilityType: first(facility.facilityType, hospital.facilityType),
    licenseNumber: first(facility.licenseNumber, hospital.licenseNumber),
    verificationStatus: first(facility.verificationStatus),
    hospitalAddress: first(
      facility.hospitalAddress,
      hospital.address,
      hospital.hospitalAddress,
      data.hospitalAddress,
    ),
    dateOfIncorporation: first(
      facility.dateOfIncorporation,
      hospital.dateOfIncorporation,
    ),
    branches: Array.isArray(branches)
      ? branches.map(text).filter(Boolean)
      : typeof branches === "string"
        ? branches
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean)
        : [],
    workHours: Object.entries(hours)
      .map(([day, value]) => [day, text(value)] as [string, string])
      .filter(([, value]) => Boolean(value)),
  };
}

function shown(value: string) {
  return value || "Not provided";
}

function date(value: string) {
  if (!value) return "Not provided";
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? value : new Date(parsed).toLocaleDateString();
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className={styles.detail}>
      <dt>{label}</dt>
      <dd>{shown(value)}</dd>
    </div>
  );
}

export function HospitalProfileScreen({ connected }: { connected: boolean }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(connected);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!connected) return;
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch("/api/hospital/profile", {
          cache: "no-store",
          signal: controller.signal,
        });
        const payload: unknown = await response.json();
        const envelope = object(payload);
        if (!response.ok || envelope.success === false)
          throw new Error(text(envelope.message) || "Unable to load hospital profile.");
        const profile = profileFromResponse(payload);
        if (!profile.fullName && !profile.email && !profile.hospitalName)
          throw new Error("The backend did not return personnel or facility details.");
        if (!controller.signal.aborted) setProfile(profile);
      } catch (cause) {
        if (!controller.signal.aborted)
          setError(
            cause instanceof Error ? cause.message : "Unable to load hospital profile.",
          );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [connected]);

  return (
    <div className={styles.page}>
      <DashboardPanel title="Medical Personnel Profile">
        {loading && <p role="status">Loading your profile…</p>}
        {error && <p role="alert">{error}</p>}
        {!connected && (
          <p className={styles.note}>
            Sign in as medical personnel to view your profile.
          </p>
        )}
        {profile && (
          <div className={styles.sections}>
            <section className={styles.section}>
              <h2>Personnel</h2>
              <dl>
                <Detail label="Practitioner ID" value={profile.practitionerId} />
                <Detail label="Full name" value={profile.fullName} />
                <Detail label="Email" value={profile.email} />
                <Detail label="Phone" value={profile.phone} />
              </dl>
            </section>
            <section className={styles.section}>
              <h2>Hospital or facility</h2>
              <dl>
                <Detail label="Name" value={profile.hospitalName} />
                <Detail
                  label="Facility type"
                  value={profile.facilityType.replaceAll("_", " ")}
                />
                <Detail label="License number" value={profile.licenseNumber} />
                <Detail
                  label="Verification status"
                  value={profile.verificationStatus.replaceAll("_", " ")}
                />
                <Detail label="Address" value={profile.hospitalAddress} />
                <Detail
                  label="Incorporated"
                  value={date(profile.dateOfIncorporation)}
                />
                <Detail label="Branches" value={profile.branches.join(", ")} />
              </dl>
            </section>
            {profile.workHours.length > 0 && (
              <section className={styles.section}>
                <h2>Work hours</h2>
                <dl>
                  {profile.workHours.map(([day, hours]) => (
                    <Detail key={day} label={day} value={hours} />
                  ))}
                </dl>
              </section>
            )}
          </div>
        )}
      </DashboardPanel>
    </div>
  );
}
