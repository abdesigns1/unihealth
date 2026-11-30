import type { Metadata } from "next";

import { HospitalProfileScreen } from "@/features/facilities/components/hospital-profile-screen";
import { isBackendConfigured } from "@/lib/server/backend";

export const metadata: Metadata = { title: "Hospital Profile | UniHealth" };

export default function HospitalProfilePage() {
  return <HospitalProfileScreen connected={isBackendConfigured()} />;
}
