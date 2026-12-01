"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  ShoppingCart,
  User,
  Search,
  Menu,
  Heart,
  ChevronDown,
  Truck,
  Sparkles,
  Trash2,
  PackageSearch,
  Shield,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AnimatedSearchInput } from "@/components/AnimatedSearchInput";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { useState, useEffect } from "react";
import { cn, formatCurrency, FREE_SHIPPING_THRESHOLD } from "@/lib/utils";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import CartItem from "./CartItem";
import { getActiveCategories } from "@/app/actions/category";
import { getProducts, syncCartPrices } from "@/app/actions/product";
import { useSession } from "next-auth/react";
import { toast } from "sonner";

const NAV_LINKS = [
  { name: "Home", href: "/" },
  { name: "Shop All", href: "/products" },
  { name: "Siddha Wellness", href: "/products?category=siddha-wellness" },
  { name: "Best Sellers", href: "/products?sort=popular" },
  { name: "Track Order", href: "/track-order" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [categories, setCategories] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [isMounted, setIsMounted] = useState(false);

  const {
    items,
    isCartOpen,
    setCartOpen,
    getTotalItems,
    getTotalPrice,
    updatePrices,
    addItem,
  } = useCartStore();
  const { items: wishlistItems, removeItem: removeWishlist } = useWishlistStore();

  useEffect(() => {
    setIsMounted(true);
    Promise.all([getActiveCategories(), getProducts()]).then(([cats, prods]) => {
      setCategories(cats);
      setProducts(prods);
    });
  }, []);

  useEffect(() => {
    if (!isMounted || items.length === 0) return;
    const itemIds = items.map((i) => ({ id: i.id, variantId: i.variantId }));
    syncCartPrices(itemIds)
      .then((updated) => {
        updatePrices(
          updated.filter((p) => p.price !== null) as {
            id: string;
            variantId?: string;
            price: number;
          }[]
        );
      })
      .catch(() => {});
  }, [isMounted]);

  const mountedTotalItems = isMounted ? getTotalItems() : 0;
  const mountedTotalPrice = isMounted ? getTotalPrice() : 0;
  const mountedItems = isMounted ? items : [];
  const mountedWishlist = isMounted ? wishlistItems : [];

  const freeShippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - mountedTotalPrice);
  const freeShippingProgress = Math.min(
    100,
    Math.round((mountedTotalPrice / FREE_SHIPPING_THRESHOLD) * 100)
  );

  // @ts-ignore
  const isAdmin = session?.user?.role === "ADMIN";

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-card/95 backdrop-blur-md">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 md:h-[72px] items-center justify-between gap-3">
          {/* Mobile Menu */}
          <div className="flex lg:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Open menu">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="overflow-y-auto">
                <SheetHeader>
                  <SheetTitle className="flex items-center gap-2.5 font-serif text-xl text-primary">
                    <Image
                      src="/logo.jpeg"
                      alt="Siddhika Store"
                      width={34}
                      height={34}
                      className="rounded-full object-cover border border-[#B8925A]/40"
                    />
                    Siddhika Store
                  </SheetTitle>
                </SheetHeader>
                <nav className="mt-6 flex flex-col gap-3">
                  {NAV_LINKS.map((link) => (
                    <SheetClose key={link.href} asChild>
                      <Link
                        href={link.href}
                        className={cn(
                          "text-base font-semibold py-1.5 transition-colors hover:text-primary",
                          pathname === link.href ? "text-primary" : "text-foreground"
                        )}
                      >
                        {link.name}
                      </Link>
                    </SheetClose>
                  ))}

                  <Accordion className="mt-2">
                    <AccordionItem title="Shop by Category" defaultOpen>
                      <div className="flex flex-col gap-2.5 pl-3 border-l border-[#B8925A]/40">
                        {categories.map((cat) => (
                          <div key={cat.id} className="flex flex-col gap-1.5">
                            <SheetClose asChild>
                              <Link
                                href={`/products?category=${cat.slug}`}
                                className="text-sm font-semibold text-foreground hover:text-primary"
                              >
                                {cat.name}
                              </Link>
                            </SheetClose>
                            {cat.subcategories?.length > 0 && (
                              <div className="flex flex-col gap-1 pl-3">
                                {cat.subcategories.map((sub: any) => (
                                  <SheetClose key={sub.id} asChild>
                                    <Link
                                      href={`/products?category=${cat.slug}&sub=${sub.slug}`}
                                      className="text-xs text-muted-foreground hover:text-primary"
                                    >
                                      {sub.name}
                                    </Link>
                                  </SheetClose>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </AccordionItem>
                  </Accordion>

                  {isAdmin && (
                    <SheetClose asChild>
                      <Link
                        href="/admin"
                        className="mt-4 flex items-center gap-2 rounded-xl bg-primary/10 px-4 py-3 text-sm font-semibold text-primary"
                      >
                        <Shield className="h-4 w-4" /> Open Store Admin
                      </Link>
                    </SheetClose>
                  )}
                </nav>
              </SheetContent>
            </Sheet>
          </div>

          {/* Logo */}
          <Link href="/" className="flex shrink-0 items-center gap-2.5 group">
            <div className="relative h-10 w-10 md:h-11 md:w-11 rounded-full overflow-hidden border border-[#B8925A]/50 bg-[#F7F1E7] shadow-xs">
              <Image
                src="/logo.jpeg"
                alt="Siddhika Store Logo"
                fill
                className="object-cover"
                priority
              />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-serif text-lg md:text-xl font-bold tracking-wide text-primary">
                SIDDHIKA
              </span>
              <span className="text-[10px] tracking-[0.28em] text-muted-foreground font-semibold uppercase">
                Store
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-6">
            <Link
              href="/"
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary",
                pathname === "/" ? "text-primary font-semibold" : "text-muted-foreground"
              )}
            >
              Home
            </Link>

            <div className="relative group">
              <button
                type="button"
                className={cn(
                  "flex items-center gap-1 text-sm font-medium transition-colors hover:text-primary outline-none cursor-pointer",
                  pathname.startsWith("/products")
                    ? "text-primary font-semibold"
                    : "text-muted-foreground"
                )}
              >
                Collections <ChevronDown className="h-4 w-4" />
              </button>
              <div className="absolute top-full left-0 pt-3 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                <div className="w-64 bg-card border rounded-2xl shadow-xl p-2 flex flex-col gap-0.5">
                  <Link
                    href="/products"
                    className="px-3 py-2 rounded-lg text-sm font-semibold hover:bg-secondary transition-colors"
                  >
                    Shop All Sacred Items
                  </Link>
                  <div className="my-1 h-px bg-border" />
                  {categories.map((cat) => (
                    <div key={cat.id} className="relative group/sub">
                      <Link
                        href={`/products?category=${cat.slug}`}
                        className="px-3 py-2 rounded-lg text-sm hover:bg-secondary transition-colors flex items-center justify-between"
                      >
                        <span className="truncate">{cat.name}</span>
                        {cat.subcategories?.length > 0 && (
                          <ChevronDown className="h-3.5 w-3.5 -rotate-90 text-muted-foreground shrink-0" />
                        )}
                      </Link>
                      {cat.subcategories?.length > 0 && (
                        <div className="absolute top-0 left-full pl-1.5 opacity-0 invisible group-hover/sub:opacity-100 group-hover/sub:visible transition-all">
                          <div className="w-56 bg-card border rounded-2xl shadow-xl p-2 flex flex-col gap-0.5">
                            {cat.subcategories.map((sub: any) => (
                              <Link
                                key={sub.id}
                                href={`/products?category=${cat.slug}&sub=${sub.slug}`}
                                className="px-3 py-2 rounded-lg text-sm hover:bg-secondary transition-colors"
                              >
                                {sub.name}
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <Link
              href="/products?sort=popular"
              className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
            >
              Best Sellers
            </Link>
            <Link
              href="/track-order"
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary flex items-center gap-1",
                pathname === "/track-order"
                  ? "text-primary font-semibold"
                  : "text-muted-foreground"
              )}
            >
              <PackageSearch className="h-3.5 w-3.5" /> Track Order
            </Link>
          </nav>

          {/* Search & Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <AnimatedSearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              products={products}
              onSubmit={() => {
                if (searchQuery.trim()) {
                  router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
                }
              }}
              className="hidden md:flex w-52 lg:w-72 xl:w-80"
            />

            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              aria-label="Search"
            >
              <Search className="h-5 w-5" />
            </Button>

            {isAdmin && (
              <Link href="/admin" className="hidden sm:inline-flex">
                <Button variant="gold" size="sm" className="rounded-full text-xs">
                  Admin CMS
                </Button>
              </Link>
            )}

            {/* Account */}
            <Link href="/account">
              <Button variant="ghost" size="icon" aria-label="Account">
                <User className="h-5 w-5" />
              </Button>
            </Link>

            {/* Wishlist Drawer */}
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="relative" aria-label="Wishlist">
                  <Heart className="h-5 w-5" />
                  {mountedWishlist.length > 0 && (
                    <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#B8925A] text-[10px] font-bold text-white">
                      {mountedWishlist.length}
                    </span>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent side="right">
                <SheetHeader>
                  <SheetTitle className="flex items-center gap-2">
                    <Heart className="h-5 w-5 text-primary" /> Saved Wishlist (
                    {mountedWishlist.length})
                  </SheetTitle>
                </SheetHeader>
                <div className="flex-1 overflow-y-auto py-4">
                  {mountedWishlist.length === 0 ? (
                    <div className="text-center py-16 space-y-3">
                      <Heart className="h-10 w-10 mx-auto text-muted-foreground/40" />
                      <p className="text-sm text-muted-foreground">
                        Save your favorite spiritual items & Siddha remedies here.
                      </p>
                      <SheetClose asChild>
                        <Link href="/products">
                          <Button variant="outline" size="sm">
                            Browse Collection
                          </Button>
                        </Link>
                      </SheetClose>
                    </div>
                  ) : (
                    <div className="divide-y">
                      {mountedWishlist.map((item) => (
                        <div key={item.id} className="flex items-center gap-3 py-4">
                          <Link
                            href={`/products/${item.id}`}
                            className="relative h-16 w-16 rounded-xl overflow-hidden bg-muted border shrink-0"
                          >
                            <Image
                              src={item.image || "/images/prod-karungali.jpg"}
                              alt={item.name}
                              fill
                              className="object-cover"
                            />
                          </Link>
                          <div className="flex-1 min-w-0">
                            <Link
                              href={`/products/${item.id}`}
                              className="text-sm font-semibold line-clamp-1 hover:text-primary"
                            >
                              {item.name}
                            </Link>
                            <p className="text-xs text-muted-foreground">{item.category}</p>
                            <p className="text-sm font-bold text-primary mt-0.5">
                              {formatCurrency(item.price)}
                            </p>
                          </div>
                          <div className="flex items-center gap-1">
                            <Button
                              size="sm"
                              onClick={() => {
                                addItem({
                                  id: item.id,
                                  name: item.name,
                                  price: item.price,
                                  comparePrice: item.comparePrice,
                                  image: item.image,
                                  category: item.category,
                                  quantity: 1,
                                  variantId: "default",
                                });
                                removeWishlist(item.id);
                                toast.success(`${item.name} moved to cart`);
                              }}
                            >
                              Move
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => removeWishlist(item.id)}
                            >
                              <Trash2 className="h-4 w-4 text-muted-foreground" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>

            {/* Cart Drawer */}
            <Sheet open={isCartOpen} onOpenChange={setCartOpen}>
              <SheetTrigger asChild>
                <Button
                  id="cart-trigger"
                  variant="ghost"
                  size="icon"
                  className="relative"
                  aria-label="Shopping Cart"
                >
                  <ShoppingCart className="h-5 w-5" />
                  {mountedTotalItems > 0 && (
                    <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                      {mountedTotalItems}
                    </span>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent side="right">
                <SheetHeader>
                  <SheetTitle className="flex items-center gap-2">
                    <ShoppingCart className="h-5 w-5 text-primary" /> Your Cart (
                    {mountedTotalItems})
                  </SheetTitle>
                </SheetHeader>

                {/* Free Shipping Progress Bar (Shopify Feature) */}
                <div className="mt-4 rounded-xl bg-secondary/70 p-3 border border-[#B8925A]/25">
                  <div className="flex items-center gap-2 text-xs font-medium text-foreground">
                    <Truck className="h-4 w-4 text-primary shrink-0" />
                    {freeShippingRemaining > 0 ? (
                      <span>
                        Add{" "}
                        <strong className="text-primary">
                          {formatCurrency(freeShippingRemaining)}
                        </strong>{" "}
                        more for <strong>FREE Pan-India Delivery</strong>
                      </span>
                    ) : (
                      <span className="text-emerald-700 font-semibold flex items-center gap-1">
                        <Sparkles className="h-3.5 w-3.5" /> Unlocked FREE Pan-India Delivery!
                      </span>
                    )}
                  </div>
                  <div className="mt-2 h-1.5 w-full rounded-full bg-border overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all duration-500 rounded-full"
                      style={{ width: `${freeShippingProgress}%` }}
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto py-2">
                  {mountedItems.length === 0 ? (
                    <div className="text-center py-16 space-y-3">
                      <ShoppingCart className="h-10 w-10 mx-auto text-muted-foreground/40" />
                      <p className="text-sm text-muted-foreground">Your sacred cart is empty.</p>
                      <SheetClose asChild>
                        <Link href="/products">
                          <Button size="sm">Explore Products</Button>
                        </Link>
                      </SheetClose>
                    </div>
                  ) : (
                    <div className="flex flex-col">
                      {mountedItems.map((item) => (
                        <CartItem key={`${item.id}-${item.variantId}`} item={item} />
                      ))}
                    </div>
                  )}
                </div>

                {mountedItems.length > 0 && (
                  <div className="border-t pt-4 space-y-3">
                    <div className="flex items-center justify-between text-base font-bold">
                      <span>Subtotal</span>
                      <span className="text-primary">{formatCurrency(mountedTotalPrice)}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Promo codes (e.g. <span className="font-mono font-semibold">SIDDHI10</span>),
                      gift wrapping &amp; COD available at checkout.
                    </p>
                    <SheetClose asChild>
                      <Link href="/checkout" className="block w-full">
                        <Button className="w-full h-11 rounded-full text-sm font-semibold">
                          Proceed to Checkout →
                        </Button>
                      </Link>
                    </SheetClose>
                  </div>
                )}
              </SheetContent>
            </Sheet>
          </div>
        </div>

        {/* Mobile Search Bar */}
        {isSearchOpen && (
          <div className="pb-3 md:hidden animate-in slide-in-from-top-2 duration-200">
            <AnimatedSearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              products={products}
              onSubmit={() => {
                if (searchQuery.trim()) {
                  setIsSearchOpen(false);
                  router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
                }
              }}
              className="w-full"
            />
          </div>
        )}
      </div>
    </header>
  );
}
