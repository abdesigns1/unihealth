import type { Metadata } from "next";

import { HomeBackdrop } from "@/features/public-site/components/home-backdrop";
import { SiteHeader } from "@/features/public-site/components/site-header";
import { isBackendConfigured } from "@/lib/server/backend";
import { ContactForm } from "@/features/public-site/components/contact-form";

import styles from "./page.module.css";

export const metadata: Metadata = { title: "Contact | UniHealth" };

export default function ContactPage() {
  return (
    <main className={styles.page}>
      <HomeBackdrop />
      <SiteHeader active="Contact" connected={isBackendConfigured()} />
      <section className={styles.content}>
        <h1>Contact UniHealth</h1>
        <p>
          Send a message about the platform. This form is a preview until the contact
          endpoint is available.
        </p>
        <ContactForm />
      </section>
    </main>
  );
}
