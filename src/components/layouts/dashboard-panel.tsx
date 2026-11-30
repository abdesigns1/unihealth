import type { ReactNode } from "react";

import styles from "./dashboard-panel.module.css";

type DashboardPanelProps = {
  children: ReactNode;
  title: string;
  footer?: ReactNode;
};

export function DashboardPanel({ children, title, footer }: DashboardPanelProps) {
  return (
    <section className={styles.panel}>
      <h1 className={styles.title}>{title}</h1>
      <div className={styles.body}>{children}</div>
      {footer && <div className={styles.footer}>{footer}</div>}
    </section>
  );
}
