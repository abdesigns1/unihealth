import type { Metadata } from "next";

import { HomeBackdrop } from "@/features/public-site/components/home-backdrop";
import { SiteHeader } from "@/features/public-site/components/site-header";
import { isBackendConfigured } from "@/lib/server/backend";
import { hospitalDirectory } from "@/mocks/unihealth-demo";

import styles from "./page.module.css";

export const metadata: Metadata = { title: "Hospitals | UniHealth" };

export default function HospitalsPage() {
  return (
    <main className={styles.page}>
      <HomeBackdrop />
      <SiteHeader active="Hospitals" connected={isBackendConfigured()} />
      <div className={styles.content}>
        <div className={styles.groups}>
          {hospitalDirectory.map((group) => (
            <section className={styles.group} key={group.title}>
              <h1 className={styles.groupTitle}>
                {group.title}
                {"subtitle" in group && <span> ({group.subtitle})</span>}
              </h1>
              <ul>
                {group.hospitals.map(([name, location]) => (
                  <li key={name}>
                    <span className={styles.hospitalName}>{name}</span> – {location}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <p className={styles.disclaimer}>
          Directory preview from the supplied design. Participation and details are
          pending verification.
        </p>
        <div className={styles.statistics} aria-label="Design statistics">
          <div>
            <strong>5000+</strong>
            <span>
              Registered
              <br />
              Hospitals
            </span>
          </div>
          <div>
            <strong>1.2m</strong>
            <span>
              Registered Health
              <br />
              Centers
            </span>
          </div>
          <div>
            <strong>5.4m</strong>
            <span>
              Active
              <br />
              Users
            </span>
          </div>
        </div>
      </div>
    </main>
  );
}
