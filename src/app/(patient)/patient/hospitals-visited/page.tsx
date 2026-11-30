import type { Metadata } from "next";
import { RecordListScreen } from "@/features/patient-profile/components/record-list-screen";
import { isBackendConfigured } from "@/lib/server/backend";

export const metadata: Metadata = { title: "Hospitals Visited | UniHealth" };

export default function HospitalsVisitedPage() {
  return <RecordListScreen connected={isBackendConfigured()} kind="hospitals" />;
}
