"use client";

import { ClerkProvider, UserButton, useUser } from "@clerk/nextjs";
import type { ReactNode } from "react";
import { AccountContext, guest } from "@/components/account-context";

function ClerkAccount({ children }: { children: ReactNode }) {
  const { isSignedIn, user } = useUser();
  const account = isSignedIn
    ? { isSignedIn: true, email: user.primaryEmailAddress?.emailAddress ?? "" }
    : guest;
  return <AccountContext.Provider value={account}>{children}</AccountContext.Provider>;
}

export function ClerkAccounts({ children }: { children: ReactNode }) {
  return <ClerkProvider><ClerkAccount>{children}</ClerkAccount></ClerkProvider>;
}

export { UserButton };
