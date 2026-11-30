"use client";

import { useState } from "react";
import styles from "./demo-action-button.module.css";

export function DemoActionButton({
  label,
  message,
}: {
  label: string;
  message: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className={styles.wrapper}>
      <button className={styles.button} onClick={() => setVisible(true)} type="button">
        {label}
      </button>
      {visible && (
        <p className={styles.message} role="status">
          {message}
        </p>
      )}
    </div>
  );
}
