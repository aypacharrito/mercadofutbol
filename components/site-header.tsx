"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AccountButton, useAccount } from "@/components/account-provider";
import { useCart } from "@/components/cart-provider";

export type NavigationCollection = { slug: string; shortLabel: string };

export function SiteHeader({ navigationCollections }: { navigationCollections: NavigationCollection[] }) {
  const { count, setIsOpen } = useCart();
  const { isSignedIn } = useAccount();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <p className="deal-bar">Buy one jersey, get the lower-priced one free. No code needed.</p>
      <div className="top-bar">
      <header className="site-header">
        <button className="mobile-menu" type="button" onClick={() => setMenuOpen((value) => !value)} aria-expanded={menuOpen} aria-label={menuOpen ? "Close navigation" : "Open navigation"}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d={menuOpen ? "M6 6l12 12M18 6 6 18" : "M4 7h16M4 12h16M4 17h16"} /></svg></button>
        <Link className="brand" href="/">
          <Image className="brand-logo" src="/brand/mercado-futbol-fireball.webp" alt="" width={52} height={52} unoptimized loading="eager" />
          <span>MERCADO <b>FÚTBOL</b></span>
        </Link>
        <form className="header-search" action="/search">
          <label htmlFor="site-search">Search</label>
          <input id="site-search" name="q" placeholder="Search teams, leagues, or countries" />
          <button type="submit" aria-label="Search"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></svg></button>
        </form>
        <div className="header-actions">
          {isSignedIn ? <Link href="/account">My Orders</Link> : <Link href="/sign-in">Sign In</Link>}
          <AccountButton />
          <button type="button" onClick={() => setIsOpen(true)} aria-label={`Open bag with ${count} items`}>Bag <span>{count}</span></button>
        </div>
      </header>
      <nav className={`main-nav ${menuOpen ? "open" : ""}`} aria-label="Main navigation">
        <Link className={pathname === "/category/clubs" ? "active" : ""} href="/category/clubs" onClick={() => setMenuOpen(false)}>All Jerseys</Link>
        {navigationCollections.map((collection) => {
          const href = `/collections/${collection.slug}`;
          return <Link className={pathname === href ? "active" : ""} href={href} key={collection.slug} onClick={() => setMenuOpen(false)}>{collection.shortLabel}</Link>;
        })}
      </nav>
      </div>
    </>
  );
}
