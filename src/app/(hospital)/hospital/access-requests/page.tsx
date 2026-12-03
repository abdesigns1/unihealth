import type { Metadata } from "next";
import { AccessRequestsScreen } from "@/features/care/components/access-requests-screen";

export const metadata: Metadata = { title: "Record Access Requests | UniHealth" };

export default function Page() {
  return <AccessRequestsScreen role="practitioner" />;
}
