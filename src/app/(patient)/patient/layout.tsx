import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/layouts/dashboard-shell";
import { isBackendConfigured } from "@/lib/server/backend";
import { getSession } from "@/lib/server/session";

export default function PatientLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<p>Loading patient dashboard…</p>}>
      <PatientGate>{children}</PatientGate>
    </Suspense>
  );
}

async function PatientGate({ children }: { children: ReactNode }) {
  const connected = isBackendConfigured();
  if (connected) {
    const session = await getSession();
    if (!session || session.role !== "USER") redirect("/sign-in?role=patient");
  }
  return (
    <DashboardShell connected={connected} kind="patient">
      {children}
    </DashboardShell>
  );
}
