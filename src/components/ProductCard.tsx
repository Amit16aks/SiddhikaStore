"use client";

import Image from "next/image";
import Link from "next/link";
import { ShoppingCart, Share2, Link2, Minus, Plus, Heart, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FaWhatsapp, FaFacebook } from "react-icons/fa";
import { formatCurrency, getDiscountPercent } from "@/lib/utils";
import { useState, useEffect } from "react";

interface ProductCardProps {
  id: string;
  name: string;
  price: number;
  comparePrice?: number | null;
  category: string;
  image?: string;
  images?: string[];
  badge?: string | null;
  avgRating?: number;
  reviewCount?: number;
  defaultVariantId?: string;
  defaultVariantName?: string;
}

export default function ProductCard({
  id,
  name,
  price,
  comparePrice,
  category,
  image,
  images,
  badge,
  avgRating = 4.8,
  reviewCount = 12,
  defaultVariantId = "default",
  defaultVariantName,
}: ProductCardProps) {
  const displayImages =
    images && images.length > 0
      ? images
      : image
      ? [image]
      : ["/images/prod-karungali.jpg"];

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isHovered || displayImages.length <= 1) {
      setActiveImageIndex(0);
      return;
    }
    setActiveImageIndex(1);
    const interval = setInterval(() => {
      setActiveImageIndex((prev) => (prev + 1) % displayImages.length);
    }, 2200);
    return () => clearInterval(interval);
  }, [isHovered, displayImages.length]);

  const items = useCartStore((s) => s.items);
  const addItem = useCartStore((s) => s.addItem);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);

  const { toggleItem, isInWishlist } = useWishlistStore();
  const wishlisted = isMounted ? isInWishlist(id) : false;

  const cartItem = isMounted
    ? items.find((i) => i.id === id && (i.variantId || "default") === defaultVariantId)
    : undefined;

  const discountPct = getDiscountPercent(price, comparePrice);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem({
      id,
      name,
      price,
      comparePrice,
      image: displayImages[0],
      category,
      quantity: 1,
      variantId: defaultVariantId,
      variantName: defaultVariantName,
    });
    toast.success(`${name} added to cart`);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleItem({
      id,
      name,
      price,
      comparePrice,
      image: displayImages[0],
      category,
    });
    toast.success(added ? "Saved to Wishlist" : "Removed from Wishlist");
  };

  const shareUrl =
    typeof window !== "undefined" ? `${window.location.origin}/products/${id}` : "";
  const shareText = `Discover ${name} at Siddhika Store`;

  return (
    <div
      className="group flex flex-col rounded-2xl border bg-card overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Image Container */}
      <Link href={`/products/${id}`} className="relative aspect-square w-full overflow-hidden bg-muted">
        <Image
          src={displayImages[activeImageIndex] || displayImages[0]}
          alt={name}
          fill
          sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Top Left Badges */}
        <div className="absolute left-2.5 top-2.5 flex flex-col gap-1.5 z-10">
          {discountPct > 0 && (
            <Badge className="bg-primary text-primary-foreground text-[10px] px-2 py-0.5 shadow-sm">
              {discountPct}% OFF
            </Badge>
          )}
          {badge && (
            <Badge variant="gold" className="text-[10px] px-2 py-0.5 shadow-sm backdrop-blur">
              {badge}
            </Badge>
          )}
        </div>

        {/* Image dots */}
        {displayImages.length > 1 && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
            {displayImages.map((_, idx) => (
              <span
                key={idx}
                className={`h-1.5 rounded-full transition-all ${
                  idx === activeImageIndex ? "w-4 bg-primary" : "w-1.5 bg-white/80"
                }`}
              />
            ))}
          </div>
        )}
      </Link>

      {/* Top Right Action Buttons (Wishlist + Share) */}
      <div className="absolute right-2.5 top-2.5 flex flex-col gap-1.5 z-20">
        <button
          type="button"
          onClick={handleWishlist}
          aria-label="Toggle Wishlist"
          className="h-8 w-8 rounded-full bg-white/90 backdrop-blur border border-border/60 flex items-center justify-center shadow-xs hover:scale-105 transition-transform cursor-pointer"
        >
          <Heart
            className={`h-4 w-4 ${
              wishlisted ? "fill-primary text-primary" : "text-foreground/70"
            }`}
          />
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger className="h-8 w-8 rounded-full bg-white/90 backdrop-blur border border-border/60 flex items-center justify-center shadow-xs opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
            <Share2 className="h-3.5 w-3.5 text-foreground/75" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
            <DropdownMenuItem
              onClick={(e) => {
                e.preventDefault();
                window.open(
                  `https://wa.me/?text=${encodeURIComponent(shareText + " " + shareUrl)}`,
                  "_blank"
                );
              }}
            >
              <FaWhatsapp className="h-4 w-4 text-green-600" /> WhatsApp
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={(e) => {
                e.preventDefault();
                window.open(
                  `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
                  "_blank"
                );
              }}
            >
              <FaFacebook className="h-4 w-4 text-blue-600" /> Facebook
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={(e) => {
                e.preventDefault();
                navigator.clipboard.writeText(shareUrl);
                toast.success("Product link copied!");
              }}
            >
              <Link2 className="h-4 w-4" /> Copy Link
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Product Info */}
      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-[#8B6A3A] truncate">
            {category}
          </span>
          <span className="inline-flex items-center gap-0.5 rounded bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800 shrink-0">
            {avgRating} <Star className="h-2.5 w-2.5 fill-emerald-700 text-emerald-700" />
            <span className="font-normal text-emerald-700">({reviewCount || 12})</span>
          </span>
        </div>

        <Link
          href={`/products/${id}`}
          className="font-medium text-sm sm:text-[15px] leading-snug text-foreground line-clamp-2 hover:text-primary transition-colors min-h-[2.5rem]"
        >
          {name}
        </Link>

        {/* Price Row */}
        <div className="mt-2 flex items-baseline gap-2 flex-wrap">
          <span className="text-base sm:text-lg font-bold text-foreground">
            {formatCurrency(price)}
          </span>
          {comparePrice && comparePrice > price && (
            <span className="text-xs text-muted-foreground line-through">
              {formatCurrency(comparePrice)}
            </span>
          )}
        </div>

        {/* Quick Add / Cart Stepper */}
        <div className="mt-3 pt-1">
          {cartItem ? (
            <div className="flex items-center justify-between rounded-xl border border-primary/40 bg-primary/5 h-9 overflow-hidden">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-9 w-9 rounded-none text-primary hover:bg-primary/10"
                onClick={() => {
                  if (cartItem.quantity <= 1) {
                    removeItem(id, defaultVariantId);
                    toast.info("Removed from cart");
                  } else {
                    updateQuantity(id, cartItem.quantity - 1, defaultVariantId);
                  }
                }}
              >
                <Minus className="h-3.5 w-3.5" />
              </Button>
              <span className="text-xs font-bold text-primary">
                {cartItem.quantity} in cart
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-9 w-9 rounded-none text-primary hover:bg-primary/10"
                onClick={() => updateQuantity(id, cartItem.quantity + 1, defaultVariantId)}
              >
                <Plus className="h-3.5 w-3.5" />
              </Button>
            </div>
          ) : (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleQuickAdd}
              className="w-full h-9 rounded-xl border-primary/30 text-primary hover:bg-primary hover:text-primary-foreground font-semibold"
            >
              <ShoppingCart className="h-3.5 w-3.5" /> Add to Cart
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
