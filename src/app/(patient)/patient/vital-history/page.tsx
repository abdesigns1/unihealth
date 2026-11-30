import type { Metadata } from "next";
import { RecordListScreen } from "@/features/patient-profile/components/record-list-screen";
import { isBackendConfigured } from "@/lib/server/backend";

export const metadata: Metadata = { title: "Vital History | UniHealth" };

export default function VitalHistoryPage() {
  return <RecordListScreen connected={isBackendConfigured()} kind="vitals" />;
}
