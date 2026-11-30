import type { Metadata } from "next";
import { ShareAccessScreen } from "@/features/consent/components/share-access-screen";
import { isBackendConfigured } from "@/lib/server/backend";
import { grantBackendPath } from "@/features/consent/grant-contract";

export const metadata: Metadata = { title: "Share Access | UniHealth" };

export default function SharePage() {
  return (
    <ShareAccessScreen
      connected={isBackendConfigured()}
      grantEnabled={Boolean(grantBackendPath())}
    />
  );
}
