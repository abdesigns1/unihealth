import { Suspense } from "react";
import { AccountActionForm } from "@/features/auth/components/account-action-form";
export default function VerifyAccountPage({
  searchParams,
}: PageProps<"/verify-account">) {
  return (
    <Suspense fallback={<p>Loading verification…</p>}>
      <VerifyForm searchParams={searchParams} />
    </Suspense>
  );
}
async function VerifyForm({
  searchParams,
}: Pick<PageProps<"/verify-account">, "searchParams">) {
  const params = await searchParams;
  return (
    <AccountActionForm
      action="verify"
      initialEmail={typeof params.email === "string" ? params.email : ""}
      initialToken={typeof params.token === "string" ? params.token : ""}
    />
  );
}
