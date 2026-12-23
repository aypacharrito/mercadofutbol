"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import { useAccount } from "@/components/account-context";
import { accountsEnabled } from "@/lib/clerk";

export { useAccount };

// Clerk is a large download, so guests only get it once accounts are switched on.
const ClerkAccounts = dynamic(() => import("@/components/clerk-account").then((module) => module.ClerkAccounts));
const UserButton = dynamic(() => import("@/components/clerk-account").then((module) => module.UserButton));

/** Without Clerk's key everyone shops as a guest, so the store still works. */
export function AccountProvider({ children }: { children: ReactNode }) {
  return accountsEnabled ? <ClerkAccounts>{children}</ClerkAccounts> : children;
}

export function AccountButton() {
  const { isSignedIn } = useAccount();
  return isSignedIn ? <UserButton /> : null;
}
