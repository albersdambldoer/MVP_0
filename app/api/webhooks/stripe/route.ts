import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe/index";

export async function POST(req: Request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) {
    return NextResponse.json({ error: "Not configured" }, { status: 503 });
  }

  const sig = (await headers()).get("stripe-signature");
  const buf = Buffer.from(await req.arrayBuffer());

  try {
    stripe.webhooks.constructEvent(buf, sig ?? "", secret);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  /* TODO: use SUPABASE_SERVICE_ROLE_KEY in a server-only client to update profiles / subscriptions. */

  return NextResponse.json({ received: true });
}
