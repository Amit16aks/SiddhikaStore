"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  Package,
  Truck,
  Home,
  Printer,
  Clock,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { getOrderById } from "@/app/actions/order";
import { formatCurrency } from "@/lib/utils";
import BrandLoader from "@/components/BrandLoader";

const STEPS = [
  { key: "CONFIRMED", label: "Order Confirmed", icon: CheckCircle2 },
  { key: "PROCESSING", label: "Sanctifying & Packing", icon: Package },
  { key: "SHIPPED", label: "In Transit", icon: Truck },
  { key: "DELIVERED", label: "Delivered", icon: Home },
];

export default function OrderConfirmationPage() {
  const { id } = useParams();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const dbOrder = await getOrderById(id as string);
      if (dbOrder) {
        setOrder(dbOrder);
      } else if (typeof window !== "undefined") {
        const cached = sessionStorage.getItem(`siddhika-order-${id}`);
        if (cached) setOrder(JSON.parse(cached));
      }
      setLoading(false);
    }
    load();
  }, [id]);

  if (loading) return <BrandLoader />;

  if (!order) {
    return (
      <div className="container mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-serif text-3xl font-bold">Order Not Found</h1>
        <p className="text-muted-foreground">
          Check your order number or visit the Track Order page.
        </p>
        <Link href="/track-order">
          <Button>Track Another Order</Button>
        </Link>
      </div>
    );
  }

  const currentIdx = Math.max(
    0,
    STEPS.findIndex((s) => s.key === order.status)
  );

  return (
    <div className="container mx-auto px-4 py-10 sm:px-6 lg:px-8 max-w-4xl space-y-8">
      {/* Header Banner */}
      <div className="rounded-3xl border bg-gradient-to-br from-emerald-50 to-card p-8 text-center space-y-3 print:border-none print:p-2">
        <Sparkles className="h-8 w-8 text-emerald-700 mx-auto print:hidden" />
        <Badge variant="success" className="uppercase tracking-wider">
          {order.status}
        </Badge>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold">
          Thank You, {order.customerName}!
        </h1>
        <p className="text-sm text-muted-foreground">
          Order Number:{" "}
          <span className="font-mono font-bold text-foreground">{order.orderNumber}</span> •
          Placed on {new Date(order.createdAt).toLocaleDateString("en-IN")}
        </p>
        <div className="pt-2 flex justify-center gap-3 print:hidden">
          <Button variant="outline" size="sm" onClick={() => window.print()} className="gap-2">
            <Printer className="h-4 w-4" /> Print GST Invoice
          </Button>
          <Link href="/products">
            <Button size="sm">Continue Shopping</Button>
          </Link>
        </div>
      </div>

      {/* Live Tracking Stepper */}
      {order.status !== "CANCELLED" ? (
        <Card className="print:hidden">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-xl font-bold">Live Order Progress</h2>
              {order.trackingNumber && (
                <span className="text-xs font-mono bg-secondary px-3 py-1 rounded-full">
                  {order.courierName}: {order.trackingNumber}
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {STEPS.map((step, idx) => {
                const done = idx <= currentIdx;
                return (
                  <div
                    key={step.key}
                    className={`rounded-xl border p-3.5 flex flex-col items-center text-center gap-2 ${
                      done
                        ? "border-primary bg-primary/5 text-primary"
                        : "border-border text-muted-foreground opacity-60"
                    }`}
                  >
                    <step.icon className="h-5 w-5" />
                    <span className="text-xs font-semibold">{step.label}</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="rounded-xl bg-destructive/10 border border-destructive/30 p-4 text-center text-sm font-semibold text-destructive flex items-center justify-center gap-2">
          <Clock className="h-4 w-4" /> This order has been cancelled.
        </div>
      )}

      {/* Invoice / Items Breakdown */}
      <Card>
        <CardContent className="p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Shipping To
              </p>
              <p className="font-semibold">{order.customerName}</p>
              <p className="text-muted-foreground">
                {order.shippingAddress?.street || order.shippingAddress?.address}
              </p>
              <p className="text-muted-foreground">
                {order.shippingAddress?.city}, {order.shippingAddress?.state} -{" "}
                {order.shippingAddress?.postalCode}
              </p>
              <p className="text-muted-foreground mt-1">Phone: {order.customerPhone}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Payment Details
              </p>
              <p className="font-semibold">Method: {order.paymentMethod}</p>
              <p className="text-muted-foreground">Status: {order.paymentStatus}</p>
              {order.paymentId && (
                <p className="text-xs font-mono text-muted-foreground mt-1">
                  Ref: {order.paymentId}
                </p>
              )}
            </div>
          </div>

          <Separator />

          <div className="divide-y">
            {order.items?.map((item: any, idx: number) => (
              <div key={idx} className="py-3 flex items-center justify-between gap-4 text-sm">
                <div>
                  <p className="font-semibold">{item.productName}</p>
                  <p className="text-xs text-muted-foreground">
                    Qty: {item.quantity} × {formatCurrency(item.priceAtPurchase)}
                    {item.variantName ? ` (${item.variantName})` : ""}
                  </p>
                </div>
                <p className="font-bold">
                  {formatCurrency(item.priceAtPurchase * item.quantity)}
                </p>
              </div>
            ))}
          </div>

          <Separator />

          <div className="space-y-1.5 text-sm max-w-xs ml-auto">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatCurrency(order.subtotalAmount)}</span>
            </div>
            {order.discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount</span>
                <span>-{formatCurrency(order.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted-foreground">Shipping</span>
              <span>
                {order.shippingAmount === 0 ? "FREE" : formatCurrency(order.shippingAmount)}
              </span>
            </div>
            {order.giftWrapFee > 0 && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Gift Wrapping</span>
                <span>{formatCurrency(order.giftWrapFee)}</span>
              </div>
            )}
            <Separator />
            <div className="flex justify-between text-base font-bold pt-1">
              <span>Grand Total</span>
              <span className="text-primary">{formatCurrency(order.totalAmount)}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
