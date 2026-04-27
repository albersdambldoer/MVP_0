import { NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe/index";

export async function POST() {
  const stripe = getStripe();
  const priceId = process.env.STRIPE_PRICE_ID_PREMIUM;
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  if (!stripe || !priceId) {
    return NextResponse.json(
      { error: "Stripe is not configured (STRIPE_SECRET_KEY, STRIPE_PRICE_ID_PREMIUM)." },
      { status: 503 },
    );
  }

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${site}/pricing?success=1`,
    cancel_url: `${site}/pricing?canceled=1`,
  });

  if (!session.url) {
    return NextResponse.json({ error: "No checkout URL" }, { status: 500 });
  }

  return NextResponse.redirect(session.url, 303);
}
