import Image from "next/image";
import Link from "next/link";

import styles from "./unihealth-logo.module.css";

type UniHealthLogoProps = {
  variant?: "header" | "auth";
};

export function UniHealthLogo({ variant = "header" }: UniHealthLogoProps) {
  return (
    <Link
      aria-label="UniHealth home"
      className={`${styles.logo} ${variant === "auth" ? styles.auth : ""}`}
      href="/"
    >
      <Image
        alt=""
        className={styles.image}
        height={94}
        priority
        src="/brand/unihealth-logo.png"
        width={96}
      />
    </Link>
  );
}
