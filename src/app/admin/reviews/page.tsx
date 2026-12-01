"use client";

import { useState, useEffect } from "react";
import { Star, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getAllReviews, toggleReviewApproval, deleteReview } from "@/app/actions/review";
import { toast } from "sonner";

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<any[]>([]);
  const load = async () => setReviews(await getAllReviews());

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl font-bold">Customer Reviews</h2>
        <p className="text-sm text-muted-foreground">
          Moderate devotee testimonials and ratings across products.
        </p>
      </div>

      <div className="rounded-2xl border bg-card overflow-hidden">
        <Table>
          <TableHeader className="bg-secondary/50">
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>Author</TableHead>
              <TableHead>Rating</TableHead>
              <TableHead>Comment</TableHead>
              <TableHead>Approved</TableHead>
              <TableHead className="text-right">Delete</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reviews.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  No database reviews found yet.
                </TableCell>
              </TableRow>
            ) : (
              reviews.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium text-xs max-w-[160px] truncate">
                    {r.product?.name}
                  </TableCell>
                  <TableCell className="text-sm">{r.authorName}</TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-1 font-bold text-amber-600 text-xs">
                      {r.rating} <Star className="h-3 w-3 fill-amber-500" />
                    </span>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground max-w-xs truncate">
                    {r.comment}
                  </TableCell>
                  <TableCell>
                    <Switch
                      checked={r.isApproved}
                      onCheckedChange={async (v) => {
                        await toggleReviewApproval(r.id, v);
                        toast.success("Review updated");
                        load();
                      }}
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={async () => {
                        await deleteReview(r.id);
                        toast.success("Review deleted");
                        load();
                      }}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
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
