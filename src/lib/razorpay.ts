import Razorpay from "razorpay";

export function isRazorpayConfigured(): boolean {
  const keyId = process.env.RAZORPAY_KEY_ID || "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET || "";
  return (
    keyId.length > 0 &&
    keySecret.length > 0 &&
    !keyId.includes("YOUR_KEY") &&
    !keySecret.includes("YOUR_RAZORPAY")
  );
}

export function getRazorpayClient() {
  if (!isRazorpayConfigured()) {
    throw new Error("Razorpay keys are not configured");
  }
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID!,
    key_secret: process.env.RAZORPAY_KEY_SECRET!,
  });
}
