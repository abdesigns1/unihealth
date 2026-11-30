"use client";

import { CircleUserRound } from "lucide-react";
import { useState } from "react";

function safeAvatarUrl(value: unknown) {
  if (typeof value !== "string") return "";
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}

export function PatientAvatar({
  avatar,
  className,
  size,
}: {
  avatar?: string | null;
  className: string;
  size: number;
}) {
  const url = safeAvatarUrl(avatar);
  const [failedUrl, setFailedUrl] = useState("");
  if (url && url !== failedUrl) {
    return (
      // The backend supplies the URL; render directly so the image is not cached by Next.js.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        alt="Patient profile photo"
        className={className}
        height={size}
        onError={() => setFailedUrl(url)}
        src={url}
        width={size}
      />
    );
  }
  return <CircleUserRound aria-hidden="true" className={className} strokeWidth={1.1} />;
}
