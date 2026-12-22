"use client";

import { ClerkProvider, UserButton, useUser } from "@clerk/nextjs";
import { createContext, useContext, type ReactNode } from "react";
import { accountsEnabled } from "@/lib/clerk";

type Account = { isSignedIn: boolean; email: string };

const guest: Account = { isSignedIn: false, email: "" };
const AccountContext = createContext<Account>(guest);

function ClerkAccount({ children }: { children: ReactNode }) {
  const { isSignedIn, user } = useUser();
  const account = isSignedIn
    ? { isSignedIn: true, email: user.primaryEmailAddress?.emailAddress ?? "" }
    : guest;
  return <AccountContext.Provider value={account}>{children}</AccountContext.Provider>;
}

/** Without Clerk's key everyone shops as a guest, so the store still works. */
export function AccountProvider({ children }: { children: ReactNode }) {
  if (!accountsEnabled) return children;
  return <ClerkProvider><ClerkAccount>{children}</ClerkAccount></ClerkProvider>;
}

export const useAccount = () => useContext(AccountContext);

export function AccountButton() {
  const { isSignedIn } = useAccount();
  return isSignedIn ? <UserButton /> : null;
}
