import type { Metadata } from "next";
import { AppointmentBookingScreen } from "@/features/care/components/appointment-booking-screen";

export const metadata: Metadata = { title: "Book Appointment | UniHealth" };

export default function Page() {
  return <AppointmentBookingScreen />;
}
