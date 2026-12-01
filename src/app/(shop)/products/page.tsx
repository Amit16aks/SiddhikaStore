"use client";

import { useState, useMemo, useEffect, Suspense } from "react";
import { Filter, ChevronDown, Star, X, SlidersHorizontal, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Checkbox } from "@/components/ui/checkbox";
import ProductCard from "@/components/ProductCard";
import BrandLoader from "@/components/BrandLoader";
import { useSearchParams, useRouter } from "next/navigation";
import { getProducts } from "@/app/actions/product";
import { getActiveCategories } from "@/app/actions/category";
import { formatCurrency, getDiscountPercent } from "@/lib/utils";
import Fuse from "fuse.js";

const SORT_OPTIONS = [
  "Featured",
  "Newest",
  "Best Sellers",
  "Price: Low to High",
  "Price: High to Low",
  "Highest Discount",
  "Top Rated",
];

function ProductsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialCategory = searchParams.get("category");
  const initialSub = searchParams.get("sub");
  const initialSort = searchParams.get("sort");
  const searchQuery = searchParams.get("search") || "";

  const [sort, setSort] = useState(() => {
    if (initialSort === "newest") return "Newest";
    if (initialSort === "popular") return "Best Sellers";
    return "Featured";
  });

  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    initialCategory ? [initialCategory] : []
  );
  const [selectedSub, setSelectedSub] = useState<string | null>(initialSub);
  const [maxPrice, setMaxPrice] = useState<number>(5000);
  const [minRating, setMinRating] = useState<number>(0);
  const [minDiscount, setMinDiscount] = useState<number>(0);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);

  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([getProducts(), getActiveCategories()]).then(([prods, cats]) => {
      setProducts(prods);
      setCategories(cats);
      setIsLoading(false);
    });
  }, []);

  useEffect(() => {
    setSelectedCategories(initialCategory ? [initialCategory] : []);
    setSelectedSub(initialSub || null);
  }, [initialCategory, initialSub]);

  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    products.forEach((p) => (p.tags || []).forEach((t: string) => tagSet.add(t)));
    return Array.from(tagSet);
  }, [products]);

  const toggleCategory = (slug: string) => {
    setSelectedCategories((prev) =>
      prev.includes(slug) ? prev.filter((c) => c !== slug) : [...prev, slug]
    );
    setSelectedSub(null);
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const clearAllFilters = () => {
    setSelectedCategories([]);
    setSelectedSub(null);
    setMaxPrice(5000);
    setMinRating(0);
    setMinDiscount(0);
    setSelectedTags([]);
    setInStockOnly(false);
    if (searchQuery) router.push("/products");
  };

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (searchQuery.trim()) {
      const fuse = new Fuse(result, {
        keys: [
          { name: "name", weight: 0.6 },
          { name: "category.name", weight: 0.25 },
          { name: "tags", weight: 0.1 },
          { name: "description", weight: 0.05 },
        ],
        threshold: 0.35,
        ignoreLocation: true,
      });
      result = fuse.search(searchQuery.trim()).map((r) => r.item);
    }

    if (selectedCategories.length > 0) {
      result = result.filter((p) => selectedCategories.includes(p.category?.slug));
    }

    if (selectedSub) {
      result = result.filter((p) => p.subCategory?.slug === selectedSub);
    }

    result = result.filter((p) => Number(p.price) <= maxPrice);

    if (minRating > 0) {
      result = result.filter((p) => (p.avgRating || 4.8) >= minRating);
    }

    if (minDiscount > 0) {
      result = result.filter(
        (p) => getDiscountPercent(p.price, p.comparePrice) >= minDiscount
      );
    }

    if (selectedTags.length > 0) {
      result = result.filter((p) =>
        selectedTags.every((t) => (p.tags || []).includes(t))
      );
    }

    if (inStockOnly) {
      result = result.filter((p) => {
        if (!p.trackInventory) return true;
        const totalStock =
          p.variants?.reduce((s: number, v: any) => s + (v.stock || 0), 0) || 0;
        return totalStock > 0;
      });
    }

    switch (sort) {
      case "Price: Low to High":
        result.sort((a, b) => a.price - b.price);
        break;
      case "Price: High to Low":
        result.sort((a, b) => b.price - a.price);
        break;
      case "Highest Discount":
        result.sort(
          (a, b) =>
            getDiscountPercent(b.price, b.comparePrice) -
            getDiscountPercent(a.price, a.comparePrice)
        );
        break;
      case "Top Rated":
        result.sort((a, b) => (b.avgRating || 4.8) - (a.avgRating || 4.8));
        break;
      case "Best Sellers":
        result.sort((a, b) => Number(b.isBestSeller) - Number(a.isBestSeller));
        break;
      case "Newest":
      case "Featured":
      default:
        break;
    }

    return result;
  }, [
    products,
    searchQuery,
    selectedCategories,
    selectedSub,
    maxPrice,
    minRating,
    minDiscount,
    selectedTags,
    inStockOnly,
    sort,
  ]);

  const activeCategoryNames = categories
    .filter((c) => selectedCategories.includes(c.slug))
    .map((c) => c.name);

  const filterPanelContent = (
    <div className="space-y-6">
      {/* Categories */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-primary mb-3">
          Categories
        </h3>
        <div className="space-y-2.5">
          {categories.map((cat) => (
            <div key={cat.id} className="space-y-1.5">
              <div className="flex items-center gap-2.5">
                <Checkbox
                  id={`cat-${cat.id}`}
                  checked={selectedCategories.includes(cat.slug)}
                  onCheckedChange={() => toggleCategory(cat.slug)}
                />
                <label
                  htmlFor={`cat-${cat.id}`}
                  className="text-sm font-medium cursor-pointer flex-1"
                >
                  {cat.name}
                </label>
              </div>
              {selectedCategories.includes(cat.slug) && cat.subcategories?.length > 0 && (
                <div className="pl-6 space-y-1.5 pt-1">
                  {cat.subcategories.map((sub: any) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() =>
                        setSelectedSub(selectedSub === sub.slug ? null : sub.slug)
                      }
                      className={`block text-xs text-left cursor-pointer ${
                        selectedSub === sub.slug
                          ? "font-bold text-primary underline"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      • {sub.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Price */}
      <div className="pt-4 border-t">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-primary">
            Max Price
          </h3>
          <span className="text-xs font-semibold text-foreground">
            Up to {formatCurrency(maxPrice)}
          </span>
        </div>
        <input
          type="range"
          min={200}
          max={5000}
          step={100}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-primary cursor-pointer"
        />
        <div className="flex flex-wrap gap-1.5 mt-2">
          {[500, 1000, 2000, 5000].map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => setMaxPrice(val)}
              className={`px-2.5 py-1 rounded-full text-[11px] border cursor-pointer transition-colors ${
                maxPrice === val
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card hover:bg-secondary"
              }`}
            >
              {val === 5000 ? "All" : `Under ₹${val}`}
            </button>
          ))}
        </div>
      </div>

      {/* Customer Rating (Amazon/Flipkart) */}
      <div className="pt-4 border-t">
        <h3 className="text-xs font-bold uppercase tracking-wider text-primary mb-2.5">
          Customer Ratings
        </h3>
        <div className="space-y-1.5">
          {[4, 3].map((rating) => (
            <button
              key={rating}
              type="button"
              onClick={() => setMinRating(minRating === rating ? 0 : rating)}
              className={`flex items-center gap-2 w-full rounded-lg px-2.5 py-1.5 text-xs cursor-pointer transition-colors ${
                minRating === rating
                  ? "bg-primary/10 text-primary font-bold"
                  : "hover:bg-secondary text-foreground"
              }`}
            >
              <span className="flex items-center gap-0.5 text-amber-500">
                {Array.from({ length: rating }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-amber-500" />
                ))}
              </span>
              <span>&amp; above</span>
            </button>
          ))}
        </div>
      </div>

      {/* Discount */}
      <div className="pt-4 border-t">
        <h3 className="text-xs font-bold uppercase tracking-wider text-primary mb-2.5">
          Discount
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {[10, 20, 25].map((pct) => (
            <button
              key={pct}
              type="button"
              onClick={() => setMinDiscount(minDiscount === pct ? 0 : pct)}
              className={`px-2.5 py-1 rounded-full text-xs border cursor-pointer transition-colors ${
                minDiscount === pct
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card hover:bg-secondary"
              }`}
            >
              {pct}%+ Off
            </button>
          ))}
        </div>
      </div>

      {/* Attributes / Tags */}
      {allTags.length > 0 && (
        <div className="pt-4 border-t">
          <h3 className="text-xs font-bold uppercase tracking-wider text-primary mb-2.5">
            Purity &amp; Craft
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {allTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs border cursor-pointer transition-colors ${
                  selectedTags.includes(tag)
                    ? "bg-[#B8925A] text-white border-[#B8925A]"
                    : "bg-card hover:bg-secondary"
                }`}
              >
                <Tag className="h-3 w-3" /> {tag}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Availability */}
      <div className="pt-4 border-t flex items-center gap-2.5">
        <Checkbox
          id="in-stock-only"
          checked={inStockOnly}
          onCheckedChange={(v) => setInStockOnly(Boolean(v))}
        />
        <label htmlFor="in-stock-only" className="text-sm font-medium cursor-pointer">
          In Stock Only
        </label>
      </div>

      <Button variant="outline" size="sm" onClick={clearAllFilters} className="w-full">
        Reset All Filters
      </Button>
    </div>
  );

  if (isLoading) return <BrandLoader />;

  return (
    <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="mb-8 pb-6 border-b flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B8925A]">
            Siddhika Store Catalog
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold mt-1">
            {searchQuery
              ? `Search: "${searchQuery}"`
              : activeCategoryNames.length > 0
              ? activeCategoryNames.join(" & ")
              : "Sacred Spiritual & Siddha Collection"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Showing {filteredProducts.length} authentic{" "}
            {filteredProducts.length === 1 ? "item" : "items"}
          </p>
        </div>

        {/* Mobile Filter + Sort Bar */}
        <div className="flex items-center gap-3">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm" className="lg:hidden gap-2">
                <Filter className="h-4 w-4" /> Filters
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="overflow-y-auto">
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-primary" /> Refine Products
                </SheetTitle>
              </SheetHeader>
              <div className="mt-5">
                {filterPanelContent}
              </div>
            </SheetContent>
          </Sheet>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                Sort: <span className="font-semibold">{sort}</span>
                <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              {SORT_OPTIONS.map((opt) => (
                <DropdownMenuItem
                  key={opt}
                  onClick={() => setSort(opt)}
                  className={sort === opt ? "bg-secondary font-semibold text-primary" : ""}
                >
                  {opt}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Active Filter Chips */}
      {(selectedCategories.length > 0 ||
        selectedSub ||
        maxPrice < 5000 ||
        minRating > 0 ||
        minDiscount > 0 ||
        selectedTags.length > 0 ||
        inStockOnly ||
        searchQuery) && (
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <span className="text-xs font-semibold text-muted-foreground mr-1">
            Active Filters:
          </span>
          {searchQuery && (
            <Badge variant="secondary" className="gap-1.5 py-1">
              Search: {searchQuery}
              <X
                className="h-3 w-3 cursor-pointer"
                onClick={() => router.push("/products")}
              />
            </Badge>
          )}
          {activeCategoryNames.map((name, idx) => (
            <Badge key={name} variant="secondary" className="gap-1.5 py-1">
              {name}
              <X
                className="h-3 w-3 cursor-pointer"
                onClick={() => toggleCategory(selectedCategories[idx])}
              />
            </Badge>
          ))}
          {maxPrice < 5000 && (
            <Badge variant="secondary" className="gap-1.5 py-1">
              Under {formatCurrency(maxPrice)}
              <X className="h-3 w-3 cursor-pointer" onClick={() => setMaxPrice(5000)} />
            </Badge>
          )}
          {minRating > 0 && (
            <Badge variant="secondary" className="gap-1.5 py-1">
              {minRating}★ &amp; up
              <X className="h-3 w-3 cursor-pointer" onClick={() => setMinRating(0)} />
            </Badge>
          )}
          {minDiscount > 0 && (
            <Badge variant="secondary" className="gap-1.5 py-1">
              {minDiscount}%+ Off
              <X className="h-3 w-3 cursor-pointer" onClick={() => setMinDiscount(0)} />
            </Badge>
          )}
          {selectedTags.map((tag) => (
            <Badge key={tag} variant="gold" className="gap-1.5 py-1">
              {tag}
              <X className="h-3 w-3 cursor-pointer" onClick={() => toggleTag(tag)} />
            </Badge>
          ))}
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-xs font-semibold text-primary hover:underline ml-2 cursor-pointer"
          >
            Clear All
          </button>
        </div>
      )}

      {/* Main Layout: Sidebar + Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-24 rounded-2xl border bg-card p-5 shadow-xs">
            {filterPanelContent}
          </div>
        </aside>

        <div className="lg:col-span-9">
          {filteredProducts.length === 0 ? (
            <div className="rounded-2xl border bg-card p-12 text-center space-y-4">
              <p className="font-serif text-2xl font-bold">No matching items found</p>
              <p className="text-sm text-muted-foreground max-w-md mx-auto">
                Try clearing some filters or searching for another spiritual item or Siddha
                formulation.
              </p>
              <Button onClick={clearAllFilters}>View All Products</Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  id={product.id}
                  name={product.name}
                  price={product.price}
                  comparePrice={product.comparePrice}
                  category={product.category?.name || "Siddha"}
                  images={product.images}
                  badge={product.badge}
                  avgRating={product.avgRating}
                  reviewCount={product.reviewCount}
                  defaultVariantId={product.variants?.[0]?.id || "default"}
                  defaultVariantName={
                    product.variants?.[0]?.combinations
                      ? Object.values(product.variants[0].combinations).join(" / ")
                      : undefined
                  }
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<BrandLoader />}>
      <ProductsContent />
    </Suspense>
  );
}
