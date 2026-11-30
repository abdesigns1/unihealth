import type { Metadata } from "next";
import { HospitalSearchScreen } from "@/features/facilities/components/hospital-search-screen";
import { isBackendConfigured } from "@/lib/server/backend";

export const metadata: Metadata = { title: "Hospital Dashboard | UniHealth" };

export default function HospitalPage() {
  return <HospitalSearchScreen connected={isBackendConfigured()} />;
}
