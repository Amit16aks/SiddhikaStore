"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CartItem as CartItemType, useCartStore } from "@/store/useCartStore";
import { formatCurrency } from "@/lib/utils";

export default function CartItem({ item }: { item: CartItemType }) {
  const { updateQuantity, removeItem } = useCartStore();
  const variantKey = item.variantId || "default";

  return (
    <div className="flex gap-4 py-4 border-b border-border/70 last:border-b-0">
      <Link
        href={`/products/${item.id}`}
        className="relative h-20 w-20 rounded-xl overflow-hidden bg-muted border shrink-0"
      >
        <Image
          src={item.image || "/images/prod-karungali.jpg"}
          alt={item.name}
          fill
          className="object-cover"
        />
      </Link>
      <div className="flex flex-1 flex-col justify-between min-w-0">
        <div>
          <div className="flex items-start justify-between gap-2">
            <Link
              href={`/products/${item.id}`}
              className="text-sm font-semibold leading-snug line-clamp-2 hover:text-primary"
            >
              {item.name}
            </Link>
            <button
              type="button"
              onClick={() => removeItem(item.id, variantKey)}
              className="text-muted-foreground hover:text-destructive p-1 cursor-pointer"
              aria-label="Remove item"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
          {item.variantName && item.variantName !== "default" && (
            <p className="text-xs text-muted-foreground mt-0.5">{item.variantName}</p>
          )}
        </div>

        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center border rounded-lg overflow-hidden bg-card h-8">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-7 rounded-none"
              onClick={() => updateQuantity(item.id, item.quantity - 1, variantKey)}
            >
              <Minus className="h-3 w-3" />
            </Button>
            <span className="px-2.5 text-xs font-semibold">{item.quantity}</span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-7 rounded-none"
              onClick={() => updateQuantity(item.id, item.quantity + 1, variantKey)}
            >
              <Plus className="h-3 w-3" />
            </Button>
          </div>
          <p className="text-sm font-bold text-foreground">
            {formatCurrency(item.price * item.quantity)}
          </p>
        </div>
      </div>
    </div>
  );
}
