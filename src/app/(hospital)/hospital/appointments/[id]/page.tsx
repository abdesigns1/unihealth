import type { Metadata } from "next";
import { ConsultationScreen } from "@/features/care/components/consultation-screen";

export const metadata: Metadata = { title: "Consultation | UniHealth" };

export default async function Page({
  params,
}: PageProps<"/hospital/appointments/[id]">) {
  const { id } = await params;
  return <ConsultationScreen id={id} role="practitioner" />;
}
