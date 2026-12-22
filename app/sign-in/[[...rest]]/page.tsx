import type { Metadata } from "next";
import { SignIn } from "@clerk/nextjs";
import { AccountsClosed } from "@/components/accounts-closed";
import { accountsEnabled } from "@/lib/clerk";

export const metadata: Metadata = { title: "Sign In", robots: { index: false } };

export default function SignInPage() {
  if (!accountsEnabled) return <AccountsClosed />;
  return (
    <main className="account-page section-shell">
      <SignIn path="/sign-in" signUpUrl="/sign-up" fallbackRedirectUrl="/account" />
    </main>
  );
}
