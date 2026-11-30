import { Suspense } from "react";
import { AccountActionForm } from "@/features/auth/components/account-action-form";
export default function ResetPasswordPage({
  searchParams,
}: PageProps<"/reset-password">) {
  return (
    <Suspense fallback={<p>Loading reset form…</p>}>
      <ResetForm searchParams={searchParams} />
    </Suspense>
  );
}
async function ResetForm({
  searchParams,
}: Pick<PageProps<"/reset-password">, "searchParams">) {
  const params = await searchParams;
  return (
    <AccountActionForm
      action="reset-password"
      initialEmail={typeof params.email === "string" ? params.email : ""}
      initialToken={typeof params.token === "string" ? params.token : ""}
    />
  );
}
