import type { Metadata } from "next";
import { SignUp } from "@clerk/nextjs";
import { AccountsClosed } from "@/components/accounts-closed";
import { accountsEnabled } from "@/lib/clerk";

export const metadata: Metadata = { title: "Create Account", robots: { index: false } };

export default function SignUpPage() {
  if (!accountsEnabled) return <AccountsClosed />;
  return (
    <main className="account-page section-shell">
      <SignUp path="/sign-up" signInUrl="/sign-in" fallbackRedirectUrl="/account" />
    </main>
  );
}
