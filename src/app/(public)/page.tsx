import { HomeBackdrop } from "@/features/public-site/components/home-backdrop";
import { RoleSelector } from "@/features/public-site/components/role-selector";
import { SiteHeader } from "@/features/public-site/components/site-header";
import { isBackendConfigured } from "@/lib/server/backend";

import styles from "./page.module.css";

// Figures shown in the supplied design. Replace with verified data before launch.
const designStatistics = [
  {
    value: "5000+",
    label: (
      <>
        Registered
        <br />
        Hospitals
      </>
    ),
  },
  {
    value: "1.2m",
    label: (
      <>
        Registered Health
        <br />
        Centers
      </>
    ),
  },
  {
    value: "5.4m",
    label: (
      <>
        Active
        <br />
        Users
      </>
    ),
  },
];

export default function HomePage() {
  return (
    <main className={styles.page}>
      <HomeBackdrop />
      <SiteHeader connected={isBackendConfigured()} />

      <div className={styles.content}>
        <section aria-labelledby="home-title" className={styles.hero}>
          <h1 className={styles.title} id="home-title">
            One <span className={styles.health}>Health</span> Record.
            <br />
            Every Hospital. <span className={styles.anywhere}>Anywhere.</span>
          </h1>
          <p className={styles.description}>
            UniHealth gives patients a single health identity that hospitals can
            <br className={styles.desktopBreak} /> securely access whenever care is
            needed.
          </p>
          <RoleSelector />
        </section>

        <section aria-label="Platform statistics" className={styles.statistics}>
          {designStatistics.map((statistic) => (
            <div className={styles.statistic} key={statistic.value}>
              <strong className={styles.statisticValue}>{statistic.value}</strong>
              <span className={styles.statisticLabel}>{statistic.label}</span>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
