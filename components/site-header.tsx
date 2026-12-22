"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AccountButton, useAccount } from "@/components/account-provider";
import { collectionDefinitions } from "@/lib/collections";
import { useCart } from "@/components/cart-provider";

export function SiteHeader() {
  const { count, setIsOpen } = useCart();
  const { isSignedIn } = useAccount();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <div className="sale-marquee" role="region" aria-label="Buy one, get one free promotion">
        <div className="sale-marquee-track" aria-hidden="true">
          {[0, 1].map((group) => (
            <div className="sale-marquee-group" key={group}>
              <span>BUY 1, GET 1 FREE</span><b>NO CODE NEEDED</b>
              <span>MIX ANY 2 JERSEYS</span><b>LOWER-PRICED JERSEY IS FREE</b>
              <span>BUY 1, GET 1 FREE</span><b>APPLIED IN YOUR BAG</b>
            </div>
          ))}
        </div>
        <span className="sr-only">Buy one jersey and get the lower-priced second jersey free. The discount is automatic.</span>
      </div>
      <header className="site-header">
        <button className="mobile-menu" type="button" onClick={() => setMenuOpen((value) => !value)} aria-expanded={menuOpen} aria-label="Open navigation">☰</button>
        <Link className="brand" href="/">
          <Image className="brand-logo" src="/brand/mercado-futbol-fireball.png" alt="" width={52} height={52} priority />
          <span>MERCADO <b>FÚTBOL</b></span>
        </Link>
        <form className="header-search" action="/search">
          <label htmlFor="site-search">Search</label>
          <input id="site-search" name="q" placeholder="Search teams, leagues, or countries" />
          <button type="submit" aria-label="Search">⌕</button>
        </form>
        <div className="header-actions">
          {isSignedIn ? <Link href="/account">My Orders</Link> : <Link href="/sign-in">Sign In</Link>}
          <AccountButton />
          <button type="button" onClick={() => setIsOpen(true)} aria-label={`Open bag with ${count} items`}>Bag <span>{count}</span></button>
        </div>
      </header>
      <nav className={`main-nav ${menuOpen ? "open" : ""}`} aria-label="Main navigation">
        <Link className={pathname === "/category/clubs" ? "active" : ""} href="/category/clubs" onClick={() => setMenuOpen(false)}>All Jerseys</Link>
        {collectionDefinitions.map((collection) => {
          const href = `/collections/${collection.slug}`;
          return <Link className={pathname === href ? "active" : ""} href={href} key={collection.slug} onClick={() => setMenuOpen(false)}>{collection.shortLabel}</Link>;
        })}
      </nav>
    </>
  );
}
