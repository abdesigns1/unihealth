import Link from "next/link";
import { UniHealthLogo } from "@/components/brand/unihealth-logo";
import { IdLookupSearch } from "./id-lookup-search";
import styles from "./site-header.module.css";

const navigation = [
  { href: "/", label: "Home" },
  { href: "/hospitals", label: "Hospitals" },
  { href: "/contact", label: "Contact" },
  { href: "/sign-in", label: "Log in" },
] as const;

export function SiteHeader({
  active = "Home",
  connected = false,
}: {
  active?: "Home" | "Hospitals" | "Contact";
  connected?: boolean;
}) {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <UniHealthLogo />

        <nav aria-label="Main navigation" className={styles.navigation}>
          {navigation.map(({ href, label }) => (
            <Link
              aria-current={active === label ? "page" : undefined}
              className={styles.navigationLink}
              href={href}
              key={href}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className={styles.searchSlot}>
          <IdLookupSearch connected={connected} />
        </div>

        <Link className={styles.signup} href="/sign-up">
          Sign up
        </Link>
      </div>
    </header>
  );
}
