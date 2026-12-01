import { getAllCustomers } from "@/app/actions/auth";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const customers = await getAllCustomers();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl font-bold">Customers &amp; Devotees</h2>
        <p className="text-sm text-muted-foreground">
          View registered accounts, order counts, and lifetime spend.
        </p>
      </div>

      <div className="rounded-2xl border bg-card overflow-hidden">
        <Table>
          <TableHeader className="bg-secondary/50">
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Orders</TableHead>
              <TableHead className="text-right">Lifetime Spend</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {customers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                  No registered database users yet (run <code className="font-mono">npm run db:seed</code> after connecting PostgreSQL).
                </TableCell>
              </TableRow>
            ) : (
              customers.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.name || "Devotee"}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{c.email}</TableCell>
                  <TableCell>
                    <Badge variant={c.role === "ADMIN" ? "default" : "secondary"}>
                      {c.role}
                    </Badge>
                  </TableCell>
                  <TableCell>{c.orderCount}</TableCell>
                  <TableCell className="text-right font-semibold">
                    {formatCurrency(c.totalSpent)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
