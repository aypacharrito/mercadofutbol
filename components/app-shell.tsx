"use client";

import { CartProvider } from "@/components/cart-provider";
import { CartDrawer } from "@/components/cart-drawer";
import { SiteHeader, type NavigationCollection } from "@/components/site-header";

export function AppShell({ children, navigationCollections }: { children: React.ReactNode; navigationCollections: NavigationCollection[] }) {
  return (
    <CartProvider>
      <SiteHeader navigationCollections={navigationCollections} />
      {children}
      <CartDrawer />
    </CartProvider>
  );
}
