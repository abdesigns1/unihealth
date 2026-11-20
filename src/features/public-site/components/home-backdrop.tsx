import styles from "./home-backdrop.module.css";

export function HomeBackdrop() {
  return (
    <svg
      aria-hidden="true"
      className={styles.backdrop}
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 1440 1024"
    >
      <path d="M0 0h1440v1024H0Z" fill="var(--uh-forest)" />
      <path
        d="M1062 448c136-53 242-62 378-42v189c-68 29-184 9-282-22-63-20-132-78-191-91Z"
        fill="var(--uh-forest-mid)"
      />
      <path
        d="M-10 518c25-106 67-205 121-251 62-54 126-43 201-30 97 17 179 88 294 86 134-3 219-42 293-21 93 26 172 132 258 211 83 76 180 92 293 81v16c-147 1-268-41-390-141-91 49-181 136-289 209-141 95-321 155-499 167C120 833 23 795-10 705Z"
        fill="var(--uh-black)"
      />
      <path
        d="M0 406 304 219M227 284l242 12 279 23M1058 474l91 96 285 64"
        fill="none"
        stroke="#030603"
        strokeWidth="1"
      />
    </svg>
  );
}
