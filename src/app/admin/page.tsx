import {
  Package,
  ShoppingCart,
  Users,
  CircleDollarSign,
  AlertTriangle,
  Database,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { getAdminOverviewStats } from "@/app/actions/analytics";
import { formatCurrency } from "@/lib/utils";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const stats = await getAdminOverviewStats();

  const cards = [
    {
      title: "Total Revenue",
      value: formatCurrency(stats.totalRevenue),
      icon: CircleDollarSign,
      sub: "Confirmed & fulfilled sales",
    },
    {
      title: "Total Orders",
      value: String(stats.totalOrders),
      icon: ShoppingCart,
      sub: "Across Razorpay & COD",
    },
    {
      title: "Active Products",
      value: String(stats.activeProducts),
      icon: Package,
      sub: "Published catalog items",
    },
    {
      title: "Registered Customers",
      value: String(stats.totalCustomers),
      icon: Users,
      sub: "Devotee accounts",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl font-bold">Store Overview</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Real-time metrics for Siddhika Store.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/products">
            <Button size="sm">+ Manage Products</Button>
          </Link>
          <Link href="/admin/orders">
            <Button variant="outline" size="sm">
              View Orders
            </Button>
          </Link>
        </div>
      </div>

      {!stats.dbConnected && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 flex items-start gap-3 text-amber-900 text-sm">
          <Database className="h-5 w-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Database Preview Mode</p>
            <p className="text-xs mt-0.5">
              Set your PostgreSQL <code className="font-mono font-bold">DATABASE_URL</code> in{" "}
              <code className="font-mono">.env</code> and run{" "}
              <code className="font-mono font-bold">npm run db:push &amp;&amp; npm run db:seed</code>{" "}
              to persist live products, orders, and edits.
            </p>
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {cards.map((c) => (
          <Card key={c.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {c.title}
              </CardTitle>
              <c.icon className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{c.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{c.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Orders */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="font-serif text-xl">Recent Orders</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.recentOrders.length === 0 ? (
              <p className="text-sm text-muted-foreground py-6 text-center">
                No orders placed in the database yet.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order #</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stats.recentOrders.map((ord: any) => (
                    <TableRow key={ord.id}>
                      <TableCell className="font-mono font-bold text-xs">
                        {ord.orderNumber}
                      </TableCell>
                      <TableCell className="text-sm">{ord.customerName}</TableCell>
                      <TableCell>
                        <Badge variant="gold" className="text-[10px]">
                          {ord.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        {formatCurrency(ord.totalAmount)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Low Stock Alerts */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="font-serif text-xl flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-600" /> Low Stock Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            {stats.lowStockVariants.length === 0 ? (
              <p className="text-sm text-muted-foreground py-6 text-center">
                All tracked product variants have healthy stock.
              </p>
            ) : (
              <div className="space-y-4">
                {stats.lowStockVariants.map((v: any) => (
                  <div
                    key={v.id}
                    className="flex items-center justify-between border-b pb-3 last:border-b-0"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="text-sm font-semibold truncate">{v.productName}</p>
                      <p className="text-xs text-muted-foreground">
                        {v.variantLabel} • SKU: {v.sku}
                      </p>
                    </div>
                    <Badge variant={v.stock <= 5 ? "destructive" : "gold"}>
                      {v.stock} left
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
