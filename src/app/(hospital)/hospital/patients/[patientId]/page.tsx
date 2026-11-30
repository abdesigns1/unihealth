import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { HospitalPatientPreview } from "@/features/facilities/components/hospital-patient-preview";
import { isBackendConfigured } from "@/lib/server/backend";
import { demoPatient } from "@/mocks/unihealth-demo";

export const metadata: Metadata = { title: "Patient Preview | UniHealth" };
export function generateStaticParams() {
  return [{ patientId: demoPatient.id }];
}

export default async function HospitalPatientPage({
  params,
}: PageProps<"/hospital/patients/[patientId]">) {
  const { patientId } = await params;
  if (isBackendConfigured() || patientId !== demoPatient.id) notFound();
  return <HospitalPatientPreview />;
}
