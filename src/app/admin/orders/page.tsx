"use client";

import { useState, useEffect } from "react";
import { Search, Eye, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { getOrders, updateOrderStatus } from "@/app/actions/order";
import { formatCurrency } from "@/lib/utils";
import { toast } from "sonner";

const STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REFUND_PROCESSING",
  "REFUND_PROCESSED",
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [courierName, setCourierName] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [newStatus, setNewStatus] = useState("");

  const load = async () => {
    const data = await getOrders();
    setOrders(data);
  };

  useEffect(() => {
    load();
  }, []);

  const openOrder = (ord: any) => {
    setSelectedOrder(ord);
    setNewStatus(ord.status);
    setCourierName(ord.courierName || "");
    setTrackingNumber(ord.trackingNumber || "");
  };

  const handleSaveOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    try {
      await updateOrderStatus(selectedOrder.id, newStatus, {
        courierName,
        trackingNumber,
      });
      toast.success(`Order ${selectedOrder.orderNumber} updated!`);
      setSelectedOrder(null);
      load();
    } catch {
      toast.error("Failed to update order");
    }
  };

  const filtered = orders.filter((o) => {
    const matchesSearch =
      o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      o.customerName.toLowerCase().includes(search.toLowerCase()) ||
      o.customerEmail.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl font-bold">Orders &amp; Fulfillment</h2>
        <p className="text-sm text-muted-foreground">
          Update status, assign courier tracking IDs &amp; inspect customer invoices.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search order # or customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-48"
        >
          <option value="ALL">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Select>
      </div>

      <div className="rounded-2xl border bg-card overflow-hidden">
        <Table>
          <TableHeader className="bg-secondary/50">
            <TableRow>
              <TableHead>Order #</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Manage</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  No orders found.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((ord) => (
                <TableRow key={ord.id}>
                  <TableCell className="font-mono font-bold text-xs">
                    {ord.orderNumber}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {new Date(ord.createdAt).toLocaleDateString("en-IN")}
                  </TableCell>
                  <TableCell>
                    <p className="text-sm font-medium">{ord.customerName}</p>
                    <p className="text-xs text-muted-foreground">{ord.customerPhone}</p>
                  </TableCell>
                  <TableCell className="text-xs">
                    {ord.paymentMethod} ({ord.paymentStatus})
                  </TableCell>
                  <TableCell className="font-bold">{formatCurrency(ord.totalAmount)}</TableCell>
                  <TableCell>
                    <Badge variant="gold">{ord.status}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="gap-1.5"
                      onClick={() => openOrder(ord)}
                    >
                      <Eye className="h-4 w-4" /> Manage
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={Boolean(selectedOrder)} onOpenChange={() => setSelectedOrder(null)}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Order {selectedOrder?.orderNumber}</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <form onSubmit={handleSaveOrder} className="space-y-4">
              <div className="text-sm bg-secondary/40 rounded-xl p-3 space-y-1">
                <p className="font-semibold">{selectedOrder.customerName}</p>
                <p className="text-xs text-muted-foreground">
                  {selectedOrder.customerEmail} • {selectedOrder.customerPhone}
                </p>
                <p className="text-xs text-muted-foreground">
                  {selectedOrder.shippingAddress?.street},{" "}
                  {selectedOrder.shippingAddress?.city},{" "}
                  {selectedOrder.shippingAddress?.state} -{" "}
                  {selectedOrder.shippingAddress?.postalCode}
                </p>
                {selectedOrder.giftWrap && (
                  <p className="text-xs text-primary font-semibold pt-1">
                    Gift Wrapped: &ldquo;{selectedOrder.giftMessage || "No note"}&rdquo;
                  </p>
                )}
              </div>

              <div className="divide-y text-sm">
                {selectedOrder.items?.map((it: any) => (
                  <div key={it.id} className="py-2 flex justify-between">
                    <span>
                      {it.quantity}× {it.productName}
                      {it.variantName ? ` (${it.variantName})` : ""}
                    </span>
                    <span className="font-semibold">
                      {formatCurrency(it.priceAtPurchase * it.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <Separator />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <Label>Order Status</Label>
                  <Select value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Courier Name</Label>
                  <Input
                    value={courierName}
                    onChange={(e) => setCourierName(e.target.value)}
                    placeholder="BlueDart / Delhivery"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Tracking Number</Label>
                  <Input
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    placeholder="AWB123456"
                  />
                </div>
              </div>

              <Button type="submit" className="w-full gap-2">
                <Truck className="h-4 w-4" /> Save Status &amp; Tracking
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
