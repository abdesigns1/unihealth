import { Mail } from "lucide-react";
import { FaApple } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";

import type { AuthProvider } from "@/features/auth/types";
import styles from "./auth-method-buttons.module.css";

type AuthMethodButtonsProps = {
  onSelect: (provider: AuthProvider) => void;
};

const methods = [
  { provider: "google", label: "Continue with Google", icon: FcGoogle },
  { provider: "apple", label: "Continue with Apple", icon: FaApple },
  { provider: "email", label: "Continue with email", icon: Mail },
] as const;

export function AuthMethodButtons({ onSelect }: AuthMethodButtonsProps) {
  return (
    <div className={styles.methods}>
      {methods.map(({ provider, label, icon: Icon }) => (
        <button
          className={styles.method}
          key={provider}
          onClick={() => onSelect(provider)}
          type="button"
        >
          <span className={styles.methodContent}>
            <Icon aria-hidden="true" className={styles.icon} />
            <span>{label}</span>
          </span>
        </button>
      ))}
    </div>
  );
}
