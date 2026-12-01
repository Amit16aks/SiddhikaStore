"use client";

import { useState } from "react";
import { PackageSearch, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { getOrderByLookup } from "@/app/actions/order";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [contact, setContact] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const order = await getOrderByLookup(orderNumber, contact);
    setLoading(false);
    if (order) {
      router.push(`/orders/${order.orderNumber}`);
    } else {
      toast.error(
        "No matching order found. Verify your Order Number (e.g. SID-10001) and email/phone."
      );
    }
  };

  return (
    <div className="container mx-auto px-4 py-16 max-w-lg">
      <div className="text-center mb-8 space-y-2">
        <div className="h-12 w-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto">
          <PackageSearch className="h-6 w-6" />
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold">Track Your Sacred Order</h1>
        <p className="text-sm text-muted-foreground">
          Enter your Siddhika Store Order ID and email or phone number to view live dispatch status.
        </p>
      </div>

      <Card>
        <CardContent className="p-6 sm:p-8">
          <form onSubmit={handleTrack} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="orderNumber">Order Number</Label>
              <Input
                id="orderNumber"
                placeholder="e.g. SID-10001"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="contact">Email or 10-Digit Phone Number</Label>
              <Input
                id="contact"
                placeholder="you@example.com or 9840011223"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                required
              />
            </div>
            <Button type="submit" size="lg" disabled={loading} className="w-full rounded-full">
              <Search className="h-4 w-4" />
              {loading ? "Locating Order..." : "Track Order"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
