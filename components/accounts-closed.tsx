import Link from "next/link";

export function AccountsClosed() {
  return (
    <main className="account-page section-shell">
      <div className="account-empty">
        <h1>Accounts aren&apos;t open yet.</h1>
        <p>You can still browse every jersey and fill your bag.</p>
        <Link className="button-primary" href="/category/new">Shop new releases</Link>
      </div>
    </main>
  );
}
