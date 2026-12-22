import { NextResponse } from "next/server";
import { listOrdersForUser } from "@/lib/db";
import { getViewerId } from "@/lib/viewer";

export async function GET() {
  const userId = await getViewerId();
  if (!userId) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  try {
    const orders = await listOrdersForUser(userId);
    return NextResponse.json({ orders });
  } catch {
    return NextResponse.json({ error: "Your orders aren't available right now." }, { status: 503 });
  }
}
