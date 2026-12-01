"use client";

import { useEffect, useState } from "react";
import { useRecentlyViewedStore } from "@/store/useRecentlyViewedStore";
import { getProducts } from "@/app/actions/product";
import ProductCard from "./ProductCard";

export default function RecentlyViewed({ currentProductId }: { currentProductId?: string }) {
  const productIds = useRecentlyViewedStore((s) => s.productIds);
  const [recentProducts, setRecentProducts] = useState<any[]>([]);

  useEffect(() => {
    const filteredIds = productIds.filter((id) => id !== currentProductId);
    if (filteredIds.length === 0) return;

    getProducts().then((all) => {
      const matched = filteredIds
        .map((id) => all.find((p: any) => p.id === id))
        .filter(Boolean)
        .slice(0, 4);
      setRecentProducts(matched);
    });
  }, [productIds, currentProductId]);

  if (recentProducts.length === 0) return null;

  return (
    <section className="mt-16 pt-12 border-t">
      <div className="flex items-end justify-between mb-6">
        <div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-foreground">
            Recently Viewed
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Continue exploring items you checked earlier.
          </p>
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        {recentProducts.map((p) => (
          <ProductCard
            key={p.id}
            id={p.id}
            name={p.name}
            price={p.price}
            comparePrice={p.comparePrice}
            category={p.category?.name || "Siddha"}
            images={p.images}
            badge={p.badge}
            avgRating={p.avgRating}
            reviewCount={p.reviewCount}
            defaultVariantId={p.variants?.[0]?.id || "default"}
            defaultVariantName={
              p.variants?.[0]?.combinations
                ? Object.values(p.variants[0].combinations).join(" / ")
                : undefined
            }
          />
        ))}
      </div>
    </section>
  );
}
