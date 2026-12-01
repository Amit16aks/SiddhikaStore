"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  getPromoCodes,
  createPromoCode,
  togglePromoCode,
  deletePromoCode,
} from "@/app/actions/promo";
import { formatCurrency } from "@/lib/utils";
import { toast } from "sonner";

export default function AdminPromosPage() {
  const [promos, setPromos] = useState<any[]>([]);
  const [code, setCode] = useState("");
  const [discount, setDiscount] = useState("10");
  const [minOrder, setMinOrder] = useState("");

  const load = async () => setPromos(await getPromoCodes());
  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createPromoCode(
        code,
        Number(discount),
        minOrder ? Number(minOrder) : undefined
      );
      toast.success(`Promo code ${code.toUpperCase()} created`);
      setCode("");
      setMinOrder("");
      load();
    } catch {
      toast.error("Failed to create promo code (ensure DB is connected)");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl font-bold">Promo Codes &amp; Offers</h2>
        <p className="text-sm text-muted-foreground">
          Create festive &amp; welcome discount codes for checkout.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Create Discount Code</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
            <div className="space-y-1.5">
              <Label>Code</Label>
              <Input
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="POURNAMI15"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Discount %</Label>
              <Input
                type="number"
                min={1}
                max={90}
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Min Order (₹ Optional)</Label>
              <Input
                type="number"
                value={minOrder}
                onChange={(e) => setMinOrder(e.target.value)}
                placeholder="999"
              />
            </div>
            <Button type="submit" className="gap-1.5">
              <Plus className="h-4 w-4" /> Create Code
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="rounded-2xl border bg-card overflow-hidden">
        <Table>
          <TableHeader className="bg-secondary/50">
            <TableRow>
              <TableHead>Code</TableHead>
              <TableHead>Discount</TableHead>
              <TableHead>Min Order</TableHead>
              <TableHead>Active</TableHead>
              <TableHead className="text-right">Delete</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {promos.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-mono font-bold text-primary">{p.code}</TableCell>
                <TableCell>{p.discountPercent}% OFF</TableCell>
                <TableCell>
                  {p.minOrderAmount ? formatCurrency(p.minOrderAmount) : "No minimum"}
                </TableCell>
                <TableCell>
                  <Switch
                    checked={p.active}
                    onCheckedChange={async (v) => {
                      try {
                        await togglePromoCode(p.id, v);
                        load();
                      } catch {
                        toast.error("DB connection required");
                      }
                    }}
                  />
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={async () => {
                      try {
                        await deletePromoCode(p.id);
                        load();
                      } catch {
                        toast.error("DB connection required");
                      }
                    }}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
