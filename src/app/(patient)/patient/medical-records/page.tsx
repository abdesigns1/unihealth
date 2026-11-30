import type { Metadata } from "next";
import { RecordListScreen } from "@/features/patient-profile/components/record-list-screen";
import { isBackendConfigured } from "@/lib/server/backend";

export const metadata: Metadata = { title: "Medical Records | UniHealth" };

export default function MedicalRecordsPage() {
  return <RecordListScreen connected={isBackendConfigured()} kind="medical" />;
}
