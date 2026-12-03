import type { Metadata } from "next";
import { AvailabilityScreen } from "@/features/care/components/availability-screen";

export const metadata: Metadata = { title: "Availability | UniHealth" };

export default function Page() {
  return <AvailabilityScreen />;
}
