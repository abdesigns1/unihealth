import type { Metadata } from "next";
import { AppointmentsScreen } from "@/features/care/components/appointments-screen";

export const metadata: Metadata = { title: "Appointments | UniHealth" };

export default function Page() {
  return <AppointmentsScreen role="practitioner" />;
}
