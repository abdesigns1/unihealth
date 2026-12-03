"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CircleUserRound } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { sendAuthRequest } from "@/features/auth/api";
import { AppointmentAlerts } from "@/features/care/components/appointment-alerts";
import { PatientAvatar } from "@/features/patient-profile/components/patient-avatar";
import { HomeBackdrop } from "@/features/public-site/components/home-backdrop";
import { demoPatient } from "@/mocks/unihealth-demo";

import styles from "./dashboard-shell.module.css";

const patientNavigation = [
  { href: "/patient", label: "My Profile" },
  { href: "/patient/medical-records", label: "Medical Records" },
  { href: "/patient/vital-history", label: "Vital History" },
  { href: "/patient/hospitals-visited", label: "Hospitals Visited" },
  { href: "/patient/practitioners", label: "Book appointment" },
  { href: "/patient/appointments", label: "Appointments" },
  { href: "/patient/access-requests", label: "Access Requests" },
] as const;

type DashboardShellProps = {
  children: ReactNode;
  kind: "patient" | "hospital";
  connected: boolean;
};

export function DashboardShell({ children, kind, connected }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [signOutNotice, setSignOutNotice] = useState(false);
  const [identity, setIdentity] = useState<{
    name?: string;
    id?: string;
    avatar?: string;
  }>({});
  const isPatient = kind === "patient";

  useEffect(() => {
    if (!connected) return;
    const controller = new AbortController();
    async function loadIdentity() {
      try {
        const response = await fetch(
          isPatient ? "/api/patient/profile" : "/api/hospital/profile",
          {
            cache: "no-store",
            signal: controller.signal,
          },
        );
        if (!response.ok) return;
        const payload: unknown = await response.json();
        if (!payload || typeof payload !== "object") return;
        const envelope = payload as Record<string, unknown>;
        const data =
          envelope.data && typeof envelope.data === "object"
            ? (envelope.data as Record<string, unknown>)
            : envelope;
        const user =
          data.user && typeof data.user === "object"
            ? (data.user as Record<string, unknown>)
            : {};
        const hospital =
          data.hospital && typeof data.hospital === "object"
            ? (data.hospital as Record<string, unknown>)
            : {};
        const personnel =
          data.medicalPersonnelProfile &&
          typeof data.medicalPersonnelProfile === "object"
            ? (data.medicalPersonnelProfile as Record<string, unknown>)
            : user.medicalPersonnelProfile &&
                typeof user.medicalPersonnelProfile === "object"
              ? (user.medicalPersonnelProfile as Record<string, unknown>)
              : {};
        setIdentity({
          name: isPatient
            ? typeof user.fullName === "string"
              ? user.fullName
              : undefined
            : typeof data.hospitalName === "string"
              ? data.hospitalName
              : typeof personnel.hospitalName === "string"
                ? personnel.hospitalName
                : typeof hospital.name === "string"
                  ? hospital.name
                  : undefined,
          id:
            isPatient && typeof data.patientId === "string"
              ? data.patientId
              : undefined,
          avatar:
            isPatient && typeof user.avatar === "string" ? user.avatar : undefined,
        });
      } catch {
        // The page's data panel displays backend failures.
      }
    }
    void loadIdentity();
    return () => controller.abort();
  }, [connected, isPatient]);
  async function signOut() {
    if (!connected) {
      setSignOutNotice(true);
      return;
    }
    try {
      await sendAuthRequest("logout");
      router.replace("/sign-in");
      router.refresh();
    } catch {
      setSignOutNotice(true);
    }
  }

  return (
    <div className={`${styles.shell} ${!isPatient ? styles.hospitalShell : ""}`}>
      <HomeBackdrop />
      <div className={styles.brand}>
        <Link aria-label="UniHealth home" href="/">
          <Image
            alt=""
            height={78}
            priority
            src="/brand/unihealth-logo.png"
            width={80}
          />
        </Link>
        <span>
          {isPatient ? "UNIFIED PATIENT" : "HOSPITAL"}
          <br />
          <span className={styles.brandAccent}>
            {isPatient ? "DATA DASHBOARD" : "DASHBOARD"}
          </span>
        </span>
      </div>
      <header className={styles.topbar}>
        <strong>
          {isPatient
            ? connected
              ? identity.name
                ? `Welcome, ${identity.name}`
                : "Patient Dashboard"
              : `Welcome, ${demoPatient.name}`
            : connected
              ? (identity.name ?? "Hospital Dashboard")
              : "ONE CARE HOSPITAL"}
        </strong>
        {isPatient && (
          <div className={styles.patientMeta}>
            {(!connected || identity.id) && (
              <span>Patient ID: {connected ? identity.id : demoPatient.id}</span>
            )}
            {connected ? (
              <PatientAvatar
                avatar={identity.avatar}
                className={styles.avatar}
                size={48}
              />
            ) : (
              <CircleUserRound
                aria-hidden="true"
                className={styles.avatar}
                size={48}
                strokeWidth={1.5}
              />
            )}
            <button onClick={signOut} type="button">
              Sign Out
            </button>
          </div>
        )}
        {!isPatient && connected && (
          <div className={styles.patientMeta}>
            <nav aria-label="Hospital navigation" className={styles.hospitalNavigation}>
              <Link
                aria-current={pathname === "/hospital" ? "page" : undefined}
                href="/hospital"
              >
                Patient search
              </Link>
              <Link
                aria-current={
                  pathname === "/hospital/appointments" ? "page" : undefined
                }
                href="/hospital/appointments"
              >
                Appointments
              </Link>
              <Link
                aria-current={
                  pathname === "/hospital/availability" ? "page" : undefined
                }
                href="/hospital/availability"
              >
                Availability
              </Link>
              <Link
                aria-current={
                  pathname === "/hospital/access-requests" ? "page" : undefined
                }
                href="/hospital/access-requests"
              >
                Record requests
              </Link>
              <Link
                aria-current={pathname === "/hospital/access-logs" ? "page" : undefined}
                href="/hospital/access-logs"
              >
                Access logs
              </Link>
              <Link
                aria-current={pathname === "/hospital/profile" ? "page" : undefined}
                href="/hospital/profile"
              >
                Profile
              </Link>
            </nav>
            <button onClick={signOut} type="button">
              Sign Out
            </button>
          </div>
        )}
      </header>
      <aside
        aria-label={isPatient ? "Patient navigation" : "Hospital navigation"}
        className={styles.sidebar}
      >
        {isPatient && (
          <nav>
            {patientNavigation.map(({ href, label }) => (
              <Link
                aria-current={pathname === href ? "page" : undefined}
                className={styles.navLink}
                href={href}
                key={href}
              >
                {label}
              </Link>
            ))}
          </nav>
        )}
        {!isPatient && (
          <Link className={styles.hospitalHome} href="/hospital">
            Patient search
          </Link>
        )}
      </aside>
      <main className={styles.main}>
        {connected && (
          <AppointmentAlerts role={isPatient ? "patient" : "practitioner"} />
        )}
        {children}
        {!connected && (
          <p className={styles.demoNote}>
            Demo interface · Sample data only · No medical data is stored or submitted
          </p>
        )}
        {signOutNotice && (
          <p className={styles.notice} role="status">
            {connected
              ? "Sign out failed. Please try again."
              : "Sign out will be available when authentication is connected."}
          </p>
        )}
      </main>
    </div>
  );
}
