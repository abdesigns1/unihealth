import styles from "./auth-backdrop.module.css";

export function AuthBackdrop() {
  return (
    <svg
      aria-hidden="true"
      className={styles.backdrop}
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 795 1024"
    >
      <path d="M0 0h795v1024H0Z" fill="var(--uh-forest)" />
      <path
        d="M0 502c37-132 89-234 170-259 66-21 121-9 220 34 129 55 221 73 405 35v302c-116 87-242 163-391 200-148 38-294 15-404-91Z"
        fill="var(--uh-black)"
      />
      <path
        d="M0 406 304 219M286 231l216 58 293 22"
        fill="none"
        stroke="#020602"
        strokeWidth="1"
      />
    </svg>
  );
}
