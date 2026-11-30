import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { HospitalRegistrationForm } from "@/features/facilities/components/hospital-registration-form";
import { PatientRegistrationForm } from "@/features/auth/components/patient-registration-form";
import { isBackendConfigured } from "@/lib/server/backend";

import styles from "./page.module.css";

export const metadata: Metadata = { title: "Sign up | UniHealth" };

type SignUpPageProps = PageProps<"/sign-up">;

async function RoleAwareSignUp({ searchParams }: SignUpPageProps) {
  const { role } = await searchParams;
  const isPersonnel = role === "personnel";
  return (
    <main className={styles.page}>
      <Link className={styles.logo} href="/">
        <Image
          alt="UniHealth home"
          height={130}
          src="/brand/unihealth-logo.png"
          width={132}
        />
      </Link>
      <section className={styles.formCard}>
        <div className={styles.heading}>
          <h1>{isPersonnel ? "Hospital Registration" : "User Personal Data"}</h1>
          <Link aria-label="Close sign-up form" href="/">
            ×
          </Link>
        </div>
        <p className={styles.note}>
          {isBackendConfigured()
            ? "Your details will be sent to the UniHealth backend for registration."
            : "Backend URL is not configured yet. Submission will show an error; no details are saved."}
        </p>
        {isPersonnel ? <HospitalRegistrationForm /> : <PatientRegistrationForm />}
        <p className={styles.hospitalLink}>
          {isPersonnel ? "Signing up as a patient?" : "Registering a hospital?"}{" "}
          <Link
            href={isPersonnel ? "/sign-up?role=patient" : "/sign-up?role=personnel"}
          >
            {isPersonnel ? "Open patient form" : "Open hospital registration"}
          </Link>
        </p>
      </section>
    </main>
  );
}

export default function SignUpPage(props: SignUpPageProps) {
  return (
    <Suspense
      fallback={<div aria-label="Loading sign-up form" className="min-h-svh" />}
    >
      <RoleAwareSignUp {...props} />
    </Suspense>
  );
}
