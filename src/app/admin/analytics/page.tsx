import { getAdminOverviewStats } from "@/app/actions/analytics";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  const stats = await getAdminOverviewStats();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl font-bold">Store Analytics</h2>
        <p className="text-sm text-muted-foreground">
          Order fulfillment breakdown, revenue performance, and inventory health.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Gross Merchandise Value</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-primary">
              {formatCurrency(stats.totalRevenue)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Average Order Value</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">
              {stats.totalOrders > 0
                ? formatCurrency(Math.round(stats.totalRevenue / stats.totalOrders))
                : "₹0"}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Published Catalog SKUs</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.activeProducts}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-serif text-xl">Orders by Fulfillment Status</CardTitle>
        </CardHeader>
        <CardContent>
          {stats.ordersByStatus.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Order status distribution will populate automatically as orders arrive.
            </p>
          ) : (
            <div className="flex flex-wrap gap-3">
              {stats.ordersByStatus.map((s) => (
                <div
                  key={s.status}
                  className="rounded-xl border bg-secondary/40 px-4 py-3 flex items-center gap-3"
                >
                  <Badge variant="gold">{s.status}</Badge>
                  <span className="text-lg font-bold">{s.count}</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
