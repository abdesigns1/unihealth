import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/layouts/dashboard-shell";
import { isBackendConfigured } from "@/lib/server/backend";
import { getSession } from "@/lib/server/session";

export default function HospitalLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<p>Loading hospital dashboard…</p>}>
      <HospitalGate>{children}</HospitalGate>
    </Suspense>
  );
}

async function HospitalGate({ children }: { children: ReactNode }) {
  const connected = isBackendConfigured();
  if (connected) {
    const session = await getSession();
    if (!session || session.role !== "MEDICAL_PERSONNEL")
      redirect("/sign-in?role=personnel");
  }
  return (
    <DashboardShell connected={connected} kind="hospital">
      {children}
    </DashboardShell>
  );
}
