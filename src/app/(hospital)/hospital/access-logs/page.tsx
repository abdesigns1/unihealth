import type { Metadata } from "next";
import { AccessLogsScreen } from "@/features/facilities/components/access-logs-screen";

export const metadata: Metadata = { title: "Access Logs | UniHealth" };

export default function AccessLogsPage() {
  return <AccessLogsScreen />;
}
