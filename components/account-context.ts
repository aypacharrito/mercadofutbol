"use client";

import { createContext, useContext } from "react";

export type Account = { isSignedIn: boolean; email: string };

export const guest: Account = { isSignedIn: false, email: "" };
export const AccountContext = createContext<Account>(guest);
export const useAccount = () => useContext(AccountContext);
