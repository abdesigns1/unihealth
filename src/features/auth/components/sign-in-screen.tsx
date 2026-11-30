"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { UniHealthLogo } from "@/components/brand/unihealth-logo";
import type { AuthProvider, AuthRole } from "@/features/auth/types";
import { AuthBackdrop } from "./auth-backdrop";
import { AuthMethodButtons } from "./auth-method-buttons";
import { EmailSignInForm } from "./email-sign-in-form";
import { RoleSelectField } from "./role-select-field";
import styles from "./sign-in-screen.module.css";

type SignInScreenProps = {
  initialRole: AuthRole;
};

const roleImages = {
  personnel: "/illustrations/medical-personnel.png",
  patient: "/illustrations/patient-user.png",
} satisfies Record<AuthRole, string>;

export function SignInScreen({ initialRole }: SignInScreenProps) {
  const router = useRouter();
  const [role, setRole] = useState<AuthRole>(initialRole);
  const [activeMethod, setActiveMethod] = useState<AuthProvider | null>(null);
  const [notice, setNotice] = useState("");

  function handleRoleChange(nextRole: AuthRole) {
    setRole(nextRole);
    setActiveMethod(null);
    setNotice("");
    router.replace(`/sign-in?role=${nextRole}`, { scroll: false });
  }

  function handleMethodSelect(provider: AuthProvider) {
    setNotice("");
    if (provider === "email") {
      setActiveMethod("email");
      return;
    }

    setActiveMethod(null);
    const name = provider === "google" ? "Google" : "Apple";
    setNotice(`${name} sign-in is not available yet.`);
  }

  return (
    <main className={styles.screen}>
      <section aria-label="UniHealth sign-in" className={styles.visualPanel}>
        <AuthBackdrop />
        <Link className={styles.homeLink} href="/">
          Home
        </Link>
        <div className={styles.roleField}>
          <RoleSelectField
            id="sign-in-role"
            onRoleChange={handleRoleChange}
            role={role}
          />
        </div>
        <div className={styles.figure} data-role={role}>
          <Image
            alt=""
            className={styles.figureImage}
            fill
            priority
            sizes="(max-width: 900px) 100vw, 55vw"
            src={roleImages[role]}
          />
        </div>
      </section>

      <section className={styles.formPanel}>
        <div className={styles.formContent}>
          <UniHealthLogo variant="auth" />
          <h1 className={styles.title}>Log in</h1>
          <div className={styles.formArea}>
            {activeMethod === "email" ? (
              <EmailSignInForm onBack={() => setActiveMethod(null)} role={role} />
            ) : (
              <AuthMethodButtons onSelect={handleMethodSelect} />
            )}
            {notice && (
              <p className={styles.notice} role="status">
                {notice}
              </p>
            )}
          </div>
          <p className={styles.signupPrompt}>
            Don’t you have an account?{" "}
            <Link href={`/sign-up?role=${role}`} key={role}>
              Sign up
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
