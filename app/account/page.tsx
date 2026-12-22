import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { orders as ordersTable } from "@/db/schema";
import { listOrdersForUser, type OrderLine } from "@/lib/db";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "My Orders" };
export const dynamic = "force-dynamic";

function statusLabel(status: string) {
  return status.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default async function AccountPage() {
  const viewer = await getViewer();
  if (!viewer) redirect("/sign-in?redirect_url=/account");

  let orders: (typeof ordersTable.$inferSelect)[] = [];
  let setupError = false;
  try {
    orders = await listOrdersForUser(viewer.userId);
  } catch {
    setupError = true;
  }

  return (
    <main className="account-page section-shell">
      <div className="account-heading">
        <div><p className="eyebrow">CUSTOMER ACCOUNT</p><h1>My Orders</h1><p>Welcome back{viewer.firstName ? `, ${viewer.firstName}` : ""}. View payment, fulfillment, and tracking status here.</p></div>
      </div>
      {setupError ? (
        <div className="account-notice"><h2>Your orders aren&apos;t available right now.</h2><p>Please check back soon.</p></div>
      ) : orders.length ? (
        <div className="order-list">
          {orders.map((order) => {
            const items = JSON.parse(order.itemsJson) as OrderLine[];
            return (
              <article className="order-card" key={order.id}>
                <div className="order-card-head"><div><span>ORDER</span><strong>{order.orderNumber}</strong></div><div><span>PLACED</span><strong>{new Date(order.createdAt).toLocaleDateString("en-US", { dateStyle: "medium" })}</strong></div><div><span>TOTAL</span><strong>${(order.totalCents / 100).toFixed(2)}</strong></div><b className={`status status-${order.status}`}>{statusLabel(order.status)}</b></div>
                <ul>{items.map((item, index) => <li key={`${item.id}-${index}`}><div><strong>{item.quantity}× {item.name}</strong><span>{item.version} · Size {item.size}{item.playerName || item.number ? ` · #${item.number || "—"} ${item.playerName}` : ""}</span></div><b>${((item.unitAmount * item.quantity) / 100).toFixed(2)}</b></li>)}</ul>
                <div className="tracking-row"><span>Tracking</span><strong>{order.trackingNumber ?? "Not shipped yet"}</strong></div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="account-empty"><h2>No orders yet.</h2><p>Your paid Mercado Fútbol orders will appear here.</p><Link className="button-primary" href="/category/new">Shop new releases</Link></div>
      )}
    </main>
  );
}
