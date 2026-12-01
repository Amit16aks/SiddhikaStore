"use server";

import crypto from "crypto";
import { getRazorpayClient, isRazorpayConfigured } from "@/lib/razorpay";
import { computeVerifiedTotals } from "./order";

export async function createRazorpayOrder(
  items: { id: string; variantId?: string; quantity: number }[],
  promoCode?: string,
  giftWrap?: boolean
) {
  if (!isRazorpayConfigured()) {
    return { configured: false as const };
  }

  const { totalAmount } = await computeVerifiedTotals(items, promoCode, giftWrap);
  const razorpay = getRazorpayClient();

  const order = await razorpay.orders.create({
    amount: Math.round(totalAmount * 100),
    currency: "INR",
    receipt: `siddhika_${Date.now()}`,
  });

  return {
    configured: true as const,
    id: order.id,
    amount: order.amount,
    currency: order.currency,
  };
}

export async function verifyRazorpayPayment(response: {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}) {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) return { success: false, error: "Razorpay secret missing" };

  const body = `${response.razorpay_order_id}|${response.razorpay_payment_id}`;
  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(body)
    .digest("hex");

  if (expectedSignature === response.razorpay_signature) {
    return { success: true };
  }
  return { success: false, error: "Payment signature verification failed" };
}
