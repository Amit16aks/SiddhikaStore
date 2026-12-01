"use client";

import { useState, useEffect } from "react";
import { useCartStore } from "@/store/useCartStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import {
  CheckCircle2,
  CreditCard,
  MapPin,
  Package,
  ShieldCheck,
  Gift,
  Tag,
  Banknote,
  Sparkles,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRazorpay } from "@/hooks/useRazorpay";
import { createRazorpayOrder, verifyRazorpayPayment } from "@/app/actions/razorpay";
import { createOrder } from "@/app/actions/order";
import { getUserAddresses } from "@/app/actions/auth";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  calculateShipping,
  formatCurrency,
  FREE_SHIPPING_THRESHOLD,
  GIFT_WRAP_FEE,
} from "@/lib/utils";

export default function CheckoutPage() {
  const [step, setStep] = useState(1);
  const { items, getTotalPrice, clearCart } = useCartStore();
  const { data: session } = useSession();
  const { loadScript } = useRazorpay();
  const router = useRouter();

  const [isMounted, setIsMounted] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState<any[]>([]);

  const [promoCode, setPromoCode] = useState("");
  const [appliedPromo, setAppliedPromo] = useState("");
  const [discountPercent, setDiscountPercent] = useState(0);

  const [giftWrap, setGiftWrap] = useState(false);
  const [giftMessage, setGiftMessage] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"RAZORPAY" | "COD">("RAZORPAY");

  const [formData, setFormData] = useState({
    email: "",
    firstName: "",
    lastName: "",
    address: "",
    city: "",
    state: "",
    postalCode: "",
    phone: "",
    saveAddress: true,
  });

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (session?.user) {
      const parts = (session.user.name || "").split(" ");
      setFormData((prev) => ({
        ...prev,
        email: prev.email || session.user?.email || "",
        firstName: prev.firstName || parts[0] || "",
        lastName: prev.lastName || parts.slice(1).join(" ") || "",
      }));
      getUserAddresses().then((addrs) => setSavedAddresses(addrs));
    }
  }, [session]);

  const subtotal = isMounted ? getTotalPrice() : 0;
  const discountAmount = Math.round((subtotal * discountPercent) / 100);
  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const shipping = calculateShipping(discountedSubtotal);
  const giftFee = giftWrap ? GIFT_WRAP_FEE : 0;
  const total = discountedSubtotal + shipping + giftFee;

  const handleApplyPromo = async () => {
    if (!promoCode.trim()) return;
    try {
      const res = await fetch("/api/promo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: promoCode, subtotal }),
      });
      const result = await res.json();
      if (result.success && result.discount) {
        setDiscountPercent(result.discount);
        setAppliedPromo(promoCode.trim().toUpperCase());
        toast.success(`Promo ${promoCode.toUpperCase()} applied! ${result.discount}% off.`);
      } else {
        setDiscountPercent(0);
        setAppliedPromo("");
        toast.error(result.error || "Invalid promo code");
      }
    } catch {
      toast.error("Failed to validate promo code.");
    }
  };

  const applySavedAddress = (addr: any) => {
    const names = (addr.fullName || "").split(" ");
    setFormData((prev) => ({
      ...prev,
      firstName: names[0] || prev.firstName,
      lastName: names.slice(1).join(" ") || prev.lastName,
      phone: addr.phone || prev.phone,
      address: addr.street,
      city: addr.city,
      state: addr.state,
      postalCode: addr.postalCode,
    }));
    toast.success("Address filled!");
  };

  const finalizeOrder = async (
    method: "RAZORPAY" | "COD" | "DEMO",
    paymentId?: string,
    razorpayOrderId?: string
  ) => {
    const res = await createOrder({
      shippingData: formData,
      items: items.map((i) => ({
        id: i.id,
        variantId: i.variantId,
        quantity: i.quantity,
      })),
      promoCode: appliedPromo || undefined,
      giftWrap,
      giftMessage: giftMessage || undefined,
      paymentMethod: method,
      paymentId,
      razorpayOrderId,
    });

    if (res.success && res.order) {
      if (typeof window !== "undefined") {
        sessionStorage.setItem(
          `siddhika-order-${res.order.orderNumber}`,
          JSON.stringify({ ...res.order, shippingAddress: formData })
        );
      }
      clearCart();
      toast.success(`Order ${res.order.orderNumber} placed!`);
      router.push(`/orders/${res.order.orderNumber}`);
    } else {
      toast.error(res.error || "Order placement failed.");
    }
  };

  const handlePlaceOrder = async () => {
    setIsProcessing(true);
    try {
      if (paymentMethod === "COD") {
        await finalizeOrder("COD");
        return;
      }

      const rzpOrder = await createRazorpayOrder(
        items.map((i) => ({ id: i.id, variantId: i.variantId, quantity: i.quantity })),
        appliedPromo || undefined,
        giftWrap
      );

      if (!rzpOrder.configured) {
        // Graceful instant demo payment when Razorpay keys are not set in .env yet
        await finalizeOrder("DEMO", `demo_pay_${Date.now()}`);
        return;
      }

      const loaded = await loadScript("https://checkout.razorpay.com/v1/checkout.js");
      if (!loaded) {
        toast.error("Razorpay checkout failed to load. Please use Cash on Delivery.");
        return;
      }

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
        name: "Siddhika Store",
        description: "Sacred Spiritual & Siddha Order",
        image: "/logo.jpeg",
        order_id: rzpOrder.id,
        handler: async function (response: any) {
          const verification = await verifyRazorpayPayment(response);
          if (verification.success) {
            await finalizeOrder(
              "RAZORPAY",
              response.razorpay_payment_id,
              response.razorpay_order_id
            );
          } else {
            toast.error("Payment verification failed. Please contact support.");
          }
        },
        prefill: {
          name: `${formData.firstName} ${formData.lastName}`,
          email: formData.email,
          contact: formData.phone,
        },
        theme: { color: "#8B1226" },
      };

      const paymentObject = new (window as any).Razorpay(options);
      paymentObject.open();
    } catch (err) {
      console.error(err);
      toast.error("Could not initialize payment.");
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isMounted) return null;

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-serif text-3xl font-bold">Your Cart is Empty</h1>
        <p className="text-muted-foreground">
          Add sacred items or Siddha wellness products before checking out.
        </p>
        <Link href="/products">
          <Button size="lg" className="rounded-full">
            Explore Siddhika Store
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-10 sm:px-6 lg:px-8 max-w-6xl">
      {/* Progress Steps */}
      <div className="flex items-center justify-center mb-10">
        {[
          { num: 1, label: "Shipping" },
          { num: 2, label: "Review & Gift" },
          { num: 3, label: "Payment" },
        ].map((s, idx) => (
          <div key={s.num} className="flex items-center">
            <div className="flex flex-col items-center gap-1.5">
              <div
                className={`h-9 w-9 rounded-full border-2 flex items-center justify-center text-sm font-bold transition-colors ${
                  step >= s.num
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground"
                }`}
              >
                {step > s.num ? <CheckCircle2 className="h-5 w-5" /> : s.num}
              </div>
              <span
                className={`text-xs font-medium ${
                  step >= s.num ? "text-primary font-semibold" : "text-muted-foreground"
                }`}
              >
                {s.label}
              </span>
            </div>
            {idx < 2 && (
              <div
                className={`w-16 sm:w-24 h-0.5 mx-3 -mt-5 ${
                  step > s.num ? "bg-primary" : "bg-border"
                }`}
              />
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Steps */}
        <div className="lg:col-span-7">
          {step === 1 && (
            <form
              className="rounded-2xl border bg-card p-6 sm:p-8 space-y-6 shadow-xs"
              onSubmit={(e) => {
                e.preventDefault();
                if (!/^[0-9]{10}$/.test(formData.phone)) {
                  toast.error("Please enter a valid 10-digit Indian mobile number.");
                  return;
                }
                if (!/^[1-9][0-9]{5}$/.test(formData.postalCode)) {
                  toast.error("Please enter a valid 6-digit pincode.");
                  return;
                }
                setStep(2);
              }}
            >
              <h2 className="font-serif text-2xl font-bold flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary" /> Delivery Address
              </h2>

              {savedAddresses.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Saved Addresses
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {savedAddresses.map((addr) => (
                      <button
                        key={addr.id}
                        type="button"
                        onClick={() => applySavedAddress(addr)}
                        className="text-left rounded-xl border p-3 hover:border-primary bg-secondary/30 transition-colors cursor-pointer"
                      >
                        <p className="text-xs font-bold text-primary">
                          {addr.label || "Saved"} • {addr.fullName}
                        </p>
                        <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                          {addr.street}, {addr.city} - {addr.postalCode}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="firstName">First Name</Label>
                  <Input
                    id="firstName"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input
                    id="lastName"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="phone">10-Digit Mobile Number</Label>
                  <Input
                    id="phone"
                    type="tel"
                    maxLength={10}
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                      })
                    }
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="address">House / Street / Landmark</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="state">State</Label>
                  <Input
                    id="state"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="postalCode">6-Digit Pincode</Label>
                  <Input
                    id="postalCode"
                    maxLength={6}
                    value={formData.postalCode}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        postalCode: e.target.value.replace(/\D/g, "").slice(0, 6),
                      })
                    }
                    required
                  />
                </div>
              </div>

              {session?.user && (
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="saveAddress"
                    checked={formData.saveAddress}
                    onCheckedChange={(v) => setFormData({ ...formData, saveAddress: Boolean(v) })}
                  />
                  <label htmlFor="saveAddress" className="text-sm cursor-pointer">
                    Save this address to my account for faster checkout
                  </label>
                </div>
              )}

              <Button type="submit" size="lg" className="w-full rounded-full">
                Continue to Review &amp; Gift Options →
              </Button>
            </form>
          )}

          {step === 2 && (
            <div className="rounded-2xl border bg-card p-6 sm:p-8 space-y-6 shadow-xs">
              <h2 className="font-serif text-2xl font-bold flex items-center gap-2">
                <Package className="h-5 w-5 text-primary" /> Review Items &amp; Sacred Gift Options
              </h2>

              <div className="divide-y">
                {items.map((item) => (
                  <div key={`${item.id}-${item.variantId}`} className="flex items-center gap-4 py-3.5">
                    <Image
                      src={item.image || "/images/prod-karungali.jpg"}
                      alt={item.name}
                      width={60}
                      height={60}
                      className="h-15 w-15 rounded-xl object-cover border"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">{item.name}</p>
                      <p className="text-xs text-muted-foreground">
                        Qty: {item.quantity}
                        {item.variantName ? ` • ${item.variantName}` : ""}
                      </p>
                    </div>
                    <p className="font-bold text-sm">
                      {formatCurrency(item.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>

              {/* Gift Wrap Option */}
              <div className="rounded-2xl bg-secondary/50 border border-[#B8925A]/30 p-4 space-y-3">
                <div className="flex items-center gap-2.5">
                  <Checkbox
                    id="giftWrap"
                    checked={giftWrap}
                    onCheckedChange={(v) => setGiftWrap(Boolean(v))}
                  />
                  <label
                    htmlFor="giftWrap"
                    className="text-sm font-semibold flex items-center gap-2 cursor-pointer"
                  >
                    <Gift className="h-4 w-4 text-primary" /> Add Sacred Silk-Ribbon Gift Wrap (+
                    {formatCurrency(GIFT_WRAP_FEE)})
                  </label>
                </div>
                {giftWrap && (
                  <Textarea
                    placeholder="Write a personal blessing or gift message to include on a printed card..."
                    value={giftMessage}
                    onChange={(e) => setGiftMessage(e.target.value)}
                  />
                )}
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(1)} className="rounded-full px-6">
                  ← Back
                </Button>
                <Button size="lg" onClick={() => setStep(3)} className="flex-1 rounded-full">
                  Continue to Payment →
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="rounded-2xl border bg-card p-6 sm:p-8 space-y-6 shadow-xs">
              <h2 className="font-serif text-2xl font-bold flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-primary" /> Select Payment Method
              </h2>

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("RAZORPAY")}
                  className={`w-full text-left rounded-2xl border-2 p-4 flex items-center justify-between cursor-pointer transition-all ${
                    paymentMethod === "RAZORPAY"
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/40"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                      <CreditCard className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-bold text-sm">
                        Razorpay Online (UPI / GPay / PhonePe / Cards / NetBanking)
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Instant confirmation • 256-bit SSL encrypted
                      </p>
                    </div>
                  </div>
                  <Sparkles className="h-4 w-4 text-[#B8925A]" />
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("COD")}
                  className={`w-full text-left rounded-2xl border-2 p-4 flex items-center justify-between cursor-pointer transition-all ${
                    paymentMethod === "COD"
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/40"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-700 flex items-center justify-center">
                      <Banknote className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-bold text-sm">Cash on Delivery (Pay at Doorstep)</p>
                      <p className="text-xs text-muted-foreground">
                        Pay via cash or UPI QR when your package arrives
                      </p>
                    </div>
                  </div>
                </button>
              </div>

              <div className="rounded-xl bg-secondary/60 p-3.5 text-xs text-muted-foreground flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0" />
                Delivering to: <strong className="text-foreground">{formData.address}, {formData.city} - {formData.postalCode}</strong>
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(2)} className="rounded-full px-6">
                  ← Back
                </Button>
                <Button
                  size="lg"
                  disabled={isProcessing}
                  onClick={handlePlaceOrder}
                  className="flex-1 rounded-full font-bold"
                >
                  {isProcessing
                    ? "Processing Order..."
                    : paymentMethod === "COD"
                    ? `Place COD Order (${formatCurrency(total)})`
                    : `Pay Securely (${formatCurrency(total)})`}
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Right Summary Sidebar */}
        <div className="lg:col-span-5">
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle className="font-serif text-xl">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Promo Input */}
              <div className="space-y-2">
                <Label className="text-xs flex items-center gap-1.5 text-muted-foreground">
                  <Tag className="h-3.5 w-3.5" /> Promo Code (Try{" "}
                  <span className="font-mono font-bold text-primary">SIDDHI10</span>)
                </Label>
                <div className="flex gap-2">
                  <Input
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="Enter promo code"
                    className="uppercase"
                  />
                  <Button type="button" variant="secondary" onClick={handleApplyPromo}>
                    Apply
                  </Button>
                </div>
              </div>

              <Separator />

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal ({items.length} items)</span>
                  <span className="font-medium">{formatCurrency(subtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <span>Promo Discount ({appliedPromo})</span>
                    <span>-{formatCurrency(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    Shipping (Free ₹{FREE_SHIPPING_THRESHOLD}+)
                  </span>
                  <span className="font-medium">
                    {shipping === 0 ? (
                      <span className="text-emerald-700 font-semibold">FREE</span>
                    ) : (
                      formatCurrency(shipping)
                    )}
                  </span>
                </div>
                {giftWrap && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Sacred Gift Wrapping</span>
                    <span className="font-medium">{formatCurrency(giftFee)}</span>
                  </div>
                )}
              </div>

              <Separator />

              <div className="flex justify-between items-baseline">
                <span className="text-base font-bold">Total Payable</span>
                <span className="text-2xl font-bold text-primary">{formatCurrency(total)}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
