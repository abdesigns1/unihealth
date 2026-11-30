import type { Metadata } from "next";
import { ProfileScreen } from "@/features/patient-profile/components/profile-screen";
import { isBackendConfigured } from "@/lib/server/backend";

export const metadata: Metadata = { title: "My Profile | UniHealth" };

export default function PatientProfilePage() {
  return <ProfileScreen connected={isBackendConfigured()} />;
}
