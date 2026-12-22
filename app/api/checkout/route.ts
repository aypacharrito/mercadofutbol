import type Stripe from "stripe";
import { NextResponse } from "next/server";
import { attachStripeSession, createPendingOrder, deletePendingOrder, type OrderLine } from "@/lib/db";
import { getProductById, itemPriceCents } from "@/lib/catalog";
import { BOGO_PROMOTION_NAME, calculateBogoPromotion } from "@/lib/promotions";
import { getStripe } from "@/lib/stripe";
import { getViewer } from "@/lib/viewer";

type CheckoutItemInput = {
  id?: string;
  version?: string;
  size?: string;
  number?: string;
  playerName?: string;
  quantity?: number;
};

const emailPattern = /^\S+@\S+\.\S+$/;

function newOrderNumber() {
  return `MF-${crypto.randomUUID().replaceAll("-", "").slice(0, 8).toUpperCase()}`;
}

function buildCheckoutLineItems(items: OrderLine[], freeQuantities: number[]) {
  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];

  items.forEach((item, index) => {
    const freeQuantity = freeQuantities[index] ?? 0;
    const paidQuantity = item.quantity - freeQuantity;
    const description = `${item.version} · Size ${item.size}${item.playerName || item.number ? ` · #${item.number || "—"} ${item.playerName}` : ""}`;
    const productData = {
      name: `${item.club} — ${item.name}`,
      description,
      metadata: { product_id: item.id },
    };

    if (paidQuantity > 0) {
      lineItems.push({
        quantity: paidQuantity,
        price_data: {
          currency: "usd",
          unit_amount: item.unitAmount,
          product_data: productData,
        },
      });
    }
    if (freeQuantity > 0) {
      lineItems.push({
        quantity: freeQuantity,
        price_data: {
          currency: "usd",
          unit_amount: 0,
          product_data: {
            ...productData,
            name: `${productData.name} — BOGO FREE`,
          },
        },
      });
    }
  });

  return lineItems;
}

export async function POST(request: Request) {
  try {
    const [viewer, body] = await Promise.all([
      getViewer(),
      request.json() as Promise<{ email?: string; items?: CheckoutItemInput[] }>,
    ]);

    const email = (viewer?.email ?? body.email ?? "").trim().toLowerCase();
    if (!emailPattern.test(email)) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    if (!Array.isArray(body.items) || body.items.length < 1 || body.items.length > 12) {
      return NextResponse.json({ error: "Your bag is empty or contains too many line items." }, { status: 400 });
    }

    const items: OrderLine[] = body.items.map((input) => {
      const product = getProductById(String(input.id ?? ""));
      const version = input.version === "Player" ? "Player" : "Fan";
      const quantity = Math.max(1, Math.min(5, Number(input.quantity) || 1));
      if (!product || !product.sizes.includes(String(input.size ?? ""))) throw new Error("Invalid product or size selection.");
      return {
        id: product.id,
        name: product.name,
        club: product.club,
        version,
        size: String(input.size),
        number: String(input.number ?? "").replace(/\D/g, "").slice(0, 2),
        playerName: String(input.playerName ?? "").trim().toUpperCase().slice(0, 14),
        unitAmount: itemPriceCents(product, version),
        quantity,
      };
    });

    const promotion = calculateBogoPromotion(items);
    const subtotalCents = promotion.promotionSubtotalCents;
    const shippingCents = subtotalCents >= 10000 ? 0 : 899;
    const orderNumber = newOrderNumber();
    const orderId = crypto.randomUUID();

    await createPendingOrder({
      id: orderId,
      orderNumber,
      clerkUserId: viewer?.userId ?? null,
      email,
      totalCents: subtotalCents + shippingCents,
      items,
    });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? new URL(request.url).origin;
    try {
      const session = await getStripe().checkout.sessions.create({
        integration_identifier: "mercado_futbol_bogo_qxmtvprk",
        mode: "payment",
        customer_email: email,
        client_reference_id: viewer?.userId,
        line_items: buildCheckoutLineItems(items, promotion.freeQuantities),
        phone_number_collection: { enabled: true },
        shipping_address_collection: { allowed_countries: ["US"] },
        shipping_options: [{
          shipping_rate_data: {
            type: "fixed_amount",
            fixed_amount: { amount: shippingCents, currency: "usd" },
            display_name: shippingCents ? "Standard U.S. shipping" : "Free U.S. shipping",
            delivery_estimate: {
              minimum: { unit: "business_day", value: 5 },
              maximum: { unit: "business_day", value: 12 },
            },
          },
        }],
        metadata: {
          order_number: orderNumber,
          promotion: BOGO_PROMOTION_NAME,
          promotion_discount_cents: String(promotion.discountCents),
        },
        success_url: `${appUrl}/order-success?order=${encodeURIComponent(orderNumber)}&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${appUrl}/cart?checkout=cancelled`,
      });
      if (!session.url) throw new Error("Stripe did not return a checkout URL.");
      await attachStripeSession(orderNumber, session.id);
      return NextResponse.json({ url: session.url, orderNumber });
    } catch (stripeError) {
      await deletePendingOrder(orderNumber);
      throw stripeError;
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Checkout could not be started.";
    if (/configured|DATABASE_URL|STRIPE_SECRET_KEY/.test(message)) {
      console.error("Checkout is not set up:", message);
      return NextResponse.json({ error: "Checkout isn't open yet. Please check back soon." }, { status: 503 });
    }
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
