"use client";

import Link from "next/link";
import { useState } from "react";

import { RoleSelectField } from "@/features/auth/components/role-select-field";
import type { AuthRole } from "@/features/auth/types";
import styles from "./role-selector.module.css";

export function RoleSelector() {
  const [role, setRole] = useState<AuthRole>("personnel");

  return (
    <div className={styles.wrapper}>
      <RoleSelectField id="home-role" onRoleChange={setRole} role={role} />
      <Link className={styles.signup} href={`/sign-up?role=${role}`}>
        Sign up
      </Link>
    </div>
  );
}
