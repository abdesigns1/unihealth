"use client";

import type { AuthRole } from "@/features/auth/types";
import styles from "./role-select-field.module.css";

type RoleSelectFieldProps = {
  id: string;
  role: AuthRole;
  onRoleChange: (role: AuthRole) => void;
};

export function RoleSelectField({ id, role, onRoleChange }: RoleSelectFieldProps) {
  return (
    <label className={styles.field} htmlFor={id}>
      <span className={styles.label}>I am a</span>
      <span className={styles.selectWrap}>
        <select
          className={styles.select}
          id={id}
          onChange={(event) => onRoleChange(event.target.value as AuthRole)}
          value={role}
        >
          <option value="personnel">Medical personnel</option>
          <option value="patient">Patient / User</option>
        </select>
        <span aria-hidden="true" className={styles.chevron} />
      </span>
    </label>
  );
}
