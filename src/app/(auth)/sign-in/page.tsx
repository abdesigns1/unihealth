import type { Metadata } from "next";
import { Suspense } from "react";

import { SignInScreen } from "@/features/auth/components/sign-in-screen";
import { parseAuthRole } from "@/features/auth/types";

export const metadata: Metadata = {
  title: "Log in | UniHealth",
  description: "Choose your UniHealth account type and sign-in method.",
};

type SignInPageProps = PageProps<"/sign-in">;

async function RoleAwareSignIn({ searchParams }: SignInPageProps) {
  const { role } = await searchParams;
  return <SignInScreen initialRole={parseAuthRole(role)} />;
}

export default function SignInPage(props: SignInPageProps) {
  return (
    <Suspense fallback={<div aria-label="Loading sign in" className="min-h-svh" />}>
      <RoleAwareSignIn {...props} />
    </Suspense>
  );
}
