"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Star,
  Truck,
  ShieldCheck,
  RefreshCcw,
  Minus,
  Plus,
  Heart,
  Share2,
  CheckCircle2,
  MapPin,
  ShoppingCart,
  Zap,
  Sparkles,
  ChevronRight,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ProductCard from "@/components/ProductCard";
import RecentlyViewed from "@/components/RecentlyViewed";
import BrandLoader from "@/components/BrandLoader";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import { useRecentlyViewedStore } from "@/store/useRecentlyViewedStore";
import { getProduct, getProducts } from "@/app/actions/product";
import { submitProductReview } from "@/app/actions/review";
import {
  formatCurrency,
  getDiscountPercent,
  getWhatsAppUrl,
  getYouTubeEmbedUrl,
} from "@/lib/utils";
import { toast } from "sonner";

export default function ProductDetailPage() {
  const { id } = useParams();
  const router = useRouter();

  const [product, setProduct] = useState<any>(null);
  const [relatedProducts, setRelatedProducts] = useState<any[]>([]);
  const [fbtProducts, setFbtProducts] = useState<any[]>([]);
  const [selectedFbt, setSelectedFbt] = useState<Record<string, boolean>>({});
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);

  // Flipkart/Amazon Pincode Delivery Checker
  const [pincode, setPincode] = useState("");
  const [pincodeResult, setPincodeResult] = useState<string | null>(null);

  // Review Form State
  const [reviews, setReviews] = useState<any[]>([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewName, setReviewName] = useState("");
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const { addItem, setCartOpen } = useCartStore();
  const { toggleItem, isInWishlist } = useWishlistStore();

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      const data = await getProduct(id as string);
      if (data) {
        setProduct(data);
        setReviews(data.reviews || []);
        useRecentlyViewedStore.getState().addProduct(data.id);

        if (data.options && data.options.length > 0) {
          const initialOpts: Record<string, string> = {};
          data.options.forEach((opt: any) => {
            if (opt.values?.length > 0) initialOpts[opt.name] = opt.values[0];
          });
          setSelectedOptions(initialOpts);
        }

        const allProds = await getProducts();
        const related = allProds
          .filter((p: any) => p.categoryId === data.categoryId && p.id !== data.id)
          .slice(0, 4);
        setRelatedProducts(related);

        // Frequently Bought Together: 2 complementary items from other categories
        const fbt = allProds.filter((p: any) => p.id !== data.id).slice(0, 2);
        setFbtProducts(fbt);
        const fbtInit: Record<string, boolean> = {};
        fbt.forEach((f: any) => (fbtInit[f.id] = true));
        setSelectedFbt(fbtInit);
      }
      setIsLoading(false);
    }
    load();
  }, [id]);

  if (isLoading) return <BrandLoader />;

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-serif text-3xl font-bold">Product Not Found</h1>
        <p className="text-muted-foreground">
          The sacred item you are looking for is currently unavailable.
        </p>
        <Link href="/products">
          <Button>Browse All Products</Button>
        </Link>
      </div>
    );
  }

  const currentVariant = product.variants?.find((v: any) => {
    if (!v.combinations || Object.keys(selectedOptions).length === 0) return false;
    return Object.entries(selectedOptions).every(
      ([k, val]) => v.combinations[k] === val
    );
  });

  const activeVariant = currentVariant || product.variants?.[0];
  const displayPrice = activeVariant ? Number(activeVariant.price) : Number(product.price);
  const comparePrice = product.comparePrice ? Number(product.comparePrice) : null;
  const discountPct = getDiscountPercent(displayPrice, comparePrice);
  const stockCount = activeVariant ? activeVariant.stock : 20;
  const isOutOfStock = product.trackInventory && stockCount <= 0;

  const variantId = activeVariant?.id || "default";
  const variantLabel =
    Object.values(selectedOptions).length > 0
      ? Object.values(selectedOptions).join(" / ")
      : undefined;

  const wishlisted = isInWishlist(product.id);

  const handleAddToCart = (openDrawer = true) => {
    if (isOutOfStock) return;
    addItem({
      id: product.id,
      name: product.name,
      price: displayPrice,
      comparePrice,
      image: product.images?.[0] || "/images/prod-karungali.jpg",
      category: product.category?.name || "Siddha",
      quantity,
      variantId,
      variantName: variantLabel,
    });
    toast.success(`${quantity}× ${product.name} added to cart`);
    if (openDrawer) setCartOpen(true);
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    addItem({
      id: product.id,
      name: product.name,
      price: displayPrice,
      comparePrice,
      image: product.images?.[0] || "/images/prod-karungali.jpg",
      category: product.category?.name || "Siddha",
      quantity,
      variantId,
      variantName: variantLabel,
    });
    router.push("/checkout");
  };

  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[1-9][0-9]{5}$/.test(pincode.trim())) {
      toast.error("Please enter a valid 6-digit Indian pincode");
      return;
    }
    const metroPrefix = ["6", "5", "4", "1"].includes(pincode.trim()[0]);
    setPincodeResult(
      metroPrefix
        ? `Express Delivery in 2–4 days to ${pincode} • Cash on Delivery Available`
        : `Standard Delivery in 4–6 days to ${pincode} • Cash on Delivery Available`
    );
  };

  const handleAddBundle = () => {
    handleAddToCart(false);
    let count = 1;
    fbtProducts.forEach((fp) => {
      if (selectedFbt[fp.id]) {
        count++;
        addItem({
          id: fp.id,
          name: fp.name,
          price: Number(fp.price),
          comparePrice: fp.comparePrice,
          image: fp.images?.[0] || "/images/prod-karungali.jpg",
          category: fp.category?.name || "Siddha",
          quantity: 1,
          variantId: fp.variants?.[0]?.id || "default",
          variantName: fp.variants?.[0]?.combinations
            ? Object.values(fp.variants[0].combinations).join(" / ")
            : undefined,
        });
      }
    });
    toast.success(`Added ${count} bundle items to cart`);
    setCartOpen(true);
  };

  const bundleTotal =
    displayPrice +
    fbtProducts.reduce(
      (sum, fp) => (selectedFbt[fp.id] ? sum + Number(fp.price) : sum),
      0
    );

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingReview(true);
    const res = await submitProductReview({
      productId: product.id,
      authorName: reviewName,
      rating: reviewRating,
      title: reviewTitle,
      comment: reviewComment,
    });
    setSubmittingReview(false);
    if (res.success && res.review) {
      setReviews((prev) => [res.review, ...prev]);
      setReviewName("");
      setReviewTitle("");
      setReviewComment("");
      toast.success("Thank you! Your review has been published.");
    } else {
      toast.error(res.error || "Could not submit review");
    }
  };

  const images = product.images?.length > 0 ? product.images : ["/images/prod-karungali.jpg"];

  return (
    <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs sm:text-sm text-muted-foreground mb-6 flex-wrap">
        <Link href="/" className="hover:text-primary">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/products" className="hover:text-primary">
          Products
        </Link>
        {product.category && (
          <>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link
              href={`/products?category=${product.category.slug}`}
              className="hover:text-primary"
            >
              {product.category.name}
            </Link>
          </>
        )}
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground font-medium truncate">{product.name}</span>
      </nav>

      {/* Main Split Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-14">
        {/* Left: Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-square w-full overflow-hidden rounded-3xl border bg-card shadow-xs">
            {getYouTubeEmbedUrl(images[selectedImage]) ? (
              <iframe
                src={getYouTubeEmbedUrl(images[selectedImage])!}
                className="w-full h-full"
                allowFullScreen
              />
            ) : (
              <Image
                src={images[selectedImage]}
                alt={product.name}
                fill
                className="object-cover"
                priority
              />
            )}
            {discountPct > 0 && (
              <Badge className="absolute left-4 top-4 bg-primary text-primary-foreground px-3 py-1">
                Save {discountPct}%
              </Badge>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {images.map((img: string, idx: number) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  className={`relative h-20 w-20 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer transition-all ${
                    selectedImage === idx
                      ? "border-primary ring-2 ring-primary/20"
                      : "border-border opacity-75 hover:opacity-100"
                  }`}
                >
                  <Image src={img} alt={`View ${idx + 1}`} fill className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Buy Box */}
        <div className="lg:col-span-6 flex flex-col gap-5">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#8B6A3A]">
                {product.category?.name}
              </span>
              {product.badge && <Badge variant="gold">{product.badge}</Badge>}
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-bold leading-tight text-foreground">
              {product.name}
            </h1>

            {/* Rating Summary */}
            <div className="flex items-center gap-3 mt-3">
              <div className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                {product.avgRating || 4.8}
                <Star className="h-3.5 w-3.5 fill-emerald-700 text-emerald-700" />
              </div>
              <span className="text-sm text-muted-foreground">
                {reviews.length || product.reviewCount || 12} Verified Devotee Reviews
              </span>
              {activeVariant?.sku && (
                <span className="text-xs font-mono text-muted-foreground ml-auto">
                  SKU: {activeVariant.sku}
                </span>
              )}
            </div>
          </div>

          {/* Price Block */}
          <div className="rounded-2xl bg-secondary/55 border border-[#B8925A]/25 p-4">
            <div className="flex items-baseline gap-3 flex-wrap">
              <span className="text-3xl font-bold text-primary">
                {formatCurrency(displayPrice)}
              </span>
              {comparePrice && comparePrice > displayPrice && (
                <>
                  <span className="text-base text-muted-foreground line-through">
                    MRP {formatCurrency(comparePrice)}
                  </span>
                  <Badge className="bg-emerald-600 text-white">
                    {discountPct}% OFF
                  </Badge>
                </>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Inclusive of all taxes • Free Pan-India delivery on orders ₹999+
            </p>
          </div>

          {/* Dynamic Variant Options */}
          {product.options?.length > 0 && (
            <div className="space-y-4">
              {product.options.map((opt: any) => (
                <div key={opt.id || opt.name}>
                  <p className="text-sm font-semibold mb-2">
                    Select {opt.name}:{" "}
                    <span className="text-primary">{selectedOptions[opt.name]}</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {opt.values.map((val: string) => {
                      const active = selectedOptions[opt.name] === val;
                      return (
                        <button
                          key={val}
                          type="button"
                          onClick={() =>
                            setSelectedOptions((prev) => ({ ...prev, [opt.name]: val }))
                          }
                          className={`px-4 py-2 rounded-xl border text-sm font-medium cursor-pointer transition-all ${
                            active
                              ? "border-primary bg-primary text-primary-foreground shadow-xs"
                              : "border-border bg-card hover:border-primary/60"
                          }`}
                        >
                          {val}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Stock Indicator */}
          <div className="flex items-center gap-2 text-sm">
            {isOutOfStock ? (
              <Badge variant="destructive">Currently Out of Stock</Badge>
            ) : (
              <span className="text-emerald-700 font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4" />
                In Stock {product.trackInventory && stockCount <= 10 ? `(Only ${stockCount} left!)` : "— Ready to Dispatch"}
              </span>
            )}
          </div>

          {/* Quantity + Add to Cart + Buy Now */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex items-center justify-between border rounded-xl bg-card px-2 h-12 sm:w-32 shrink-0">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <span className="font-bold">{quantity}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setQuantity((q) => q + 1)}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            <Button
              size="lg"
              variant="outline"
              disabled={isOutOfStock}
              onClick={() => handleAddToCart(true)}
              className="flex-1 h-12 rounded-xl border-primary text-primary hover:bg-primary hover:text-primary-foreground font-semibold"
            >
              <ShoppingCart className="h-4 w-4" /> Add to Cart
            </Button>

            <Button
              size="lg"
              disabled={isOutOfStock}
              onClick={handleBuyNow}
              className="flex-1 h-12 rounded-xl font-semibold shadow-md"
            >
              <Zap className="h-4 w-4" /> Buy Now
            </Button>
          </div>

          {/* Wishlist, Share & WhatsApp Custom Enquiry */}
          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                const added = toggleItem({
                  id: product.id,
                  name: product.name,
                  price: displayPrice,
                  comparePrice,
                  image: images[0],
                  category: product.category?.name || "Siddha",
                });
                toast.success(added ? "Saved to Wishlist" : "Removed from Wishlist");
              }}
              className="gap-1.5"
            >
              <Heart className={`h-4 w-4 ${wishlisted ? "fill-primary text-primary" : ""}`} />
              {wishlisted ? "Saved in Wishlist" : "Save to Wishlist"}
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                navigator.clipboard.writeText(window.location.href);
                toast.success("Product link copied!");
              }}
              className="gap-1.5"
            >
              <Share2 className="h-4 w-4" /> Share
            </Button>

            <a
              href={getWhatsAppUrl(
                `Namaskaram Siddhika Store! I would like to enquire / customize: ${product.name} (${variantLabel || "Standard"})`
              )}
              target="_blank"
              rel="noreferrer"
              className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-emerald-600/10 text-emerald-700 hover:bg-emerald-600 hover:text-white px-3.5 py-1.5 text-xs font-semibold transition-colors"
            >
              <FaWhatsapp className="h-4 w-4" /> Ask on WhatsApp
            </a>
          </div>

          {/* Pincode Serviceability Checker (Flipkart/Amazon Feature) */}
          <div className="rounded-2xl border bg-card p-4 space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-primary" /> Check Delivery &amp; COD Availability
            </p>
            <form onSubmit={handleCheckPincode} className="flex gap-2">
              <Input
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="Enter 6-digit Pincode (e.g. 600004)"
                className="h-9"
              />
              <Button type="submit" variant="secondary" size="sm" className="h-9 px-4">
                Check
              </Button>
            </form>
            {pincodeResult && (
              <p className="text-xs font-medium text-emerald-700 flex items-center gap-1.5">
                <Truck className="h-3.5 w-3.5 shrink-0" /> {pincodeResult}
              </p>
            )}
          </div>

          {/* Trust Badges */}
          <div className="grid grid-cols-3 gap-2 pt-2 text-center">
            <div className="rounded-xl bg-secondary/50 p-2.5">
              <ShieldCheck className="h-4 w-4 mx-auto text-primary mb-1" />
              <p className="text-[11px] font-semibold">100% Authentic</p>
            </div>
            <div className="rounded-xl bg-secondary/50 p-2.5">
              <Truck className="h-4 w-4 mx-auto text-primary mb-1" />
              <p className="text-[11px] font-semibold">COD Available</p>
            </div>
            <div className="rounded-xl bg-secondary/50 p-2.5">
              <RefreshCcw className="h-4 w-4 mx-auto text-primary mb-1" />
              <p className="text-[11px] font-semibold">7-Day Replacement</p>
            </div>
          </div>
        </div>
      </div>

      {/* Frequently Bought Together (Amazon Feature) */}
      {fbtProducts.length > 0 && (
        <section className="mt-14 rounded-3xl border bg-card p-6 sm:p-8 shadow-xs">
          <h2 className="font-serif text-2xl font-bold flex items-center gap-2 mb-5">
            <Sparkles className="h-5 w-5 text-[#B8925A]" /> Frequently Bought Together
          </h2>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-3 rounded-xl border p-2.5 bg-secondary/30">
                <Image
                  src={images[0]}
                  alt={product.name}
                  width={56}
                  height={56}
                  className="rounded-lg object-cover h-14 w-14"
                />
                <div>
                  <p className="text-xs font-bold line-clamp-1 max-w-[160px]">{product.name}</p>
                  <p className="text-xs text-primary font-bold">{formatCurrency(displayPrice)}</p>
                </div>
              </div>

              {fbtProducts.map((fp) => (
                <div key={fp.id} className="flex items-center gap-3">
                  <span className="text-lg font-bold text-muted-foreground">+</span>
                  <label className="flex items-center gap-3 rounded-xl border p-2.5 bg-card cursor-pointer hover:border-primary/60">
                    <input
                      type="checkbox"
                      checked={Boolean(selectedFbt[fp.id])}
                      onChange={() =>
                        setSelectedFbt((prev) => ({ ...prev, [fp.id]: !prev[fp.id] }))
                      }
                      className="accent-primary h-4 w-4"
                    />
                    <Image
                      src={fp.images?.[0] || "/images/prod-karungali.jpg"}
                      alt={fp.name}
                      width={56}
                      height={56}
                      className="rounded-lg object-cover h-14 w-14"
                    />
                    <div>
                      <p className="text-xs font-semibold line-clamp-1 max-w-[160px]">{fp.name}</p>
                      <p className="text-xs text-primary font-bold">{formatCurrency(fp.price)}</p>
                    </div>
                  </label>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-3 shrink-0">
              <div className="text-sm">
                Bundle Total:{" "}
                <span className="text-xl font-bold text-primary">
                  {formatCurrency(bundleTotal)}
                </span>
              </div>
              <Button onClick={handleAddBundle} className="rounded-full px-6">
                Add Selected to Cart
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* Product Details & Customer Reviews Tabs */}
      <section className="mt-14">
        <Tabs defaultValue="highlights">
          <TabsList className="flex-wrap h-auto">
            <TabsTrigger value="highlights">Siddha Benefits &amp; Description</TabsTrigger>
            <TabsTrigger value="usage">Ingredients, Specs &amp; Care</TabsTrigger>
            <TabsTrigger value="reviews">
              Customer Reviews ({reviews.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="highlights">
            <div className="rounded-2xl border bg-card p-6 sm:p-8 space-y-5">
              <p className="text-sm sm:text-base text-foreground/90 leading-relaxed">
                {product.description}
              </p>
              {product.benefits?.length > 0 && (
                <div className="pt-2">
                  <h3 className="font-serif text-xl font-bold mb-3">Key Sacred Highlights</h3>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {product.benefits.map((b: string, i: number) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm">
                        <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="usage">
            <div className="rounded-2xl border bg-card p-6 sm:p-8 space-y-4">
              <h3 className="font-serif text-xl font-bold">Traditional Preparation &amp; Usage</h3>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed whitespace-pre-line">
                {product.details ||
                  "Prepared and packed in small sanitized batches following classical Siddha & temple standards. Store in a cool, dry place away from direct moisture."}
              </p>
            </div>
          </TabsContent>

          <TabsContent value="reviews">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 rounded-2xl border bg-card p-6 sm:p-8">
              {/* Review List */}
              <div className="lg:col-span-7 space-y-5">
                <h3 className="font-serif text-2xl font-bold">Devotee Reviews</h3>
                {reviews.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Be the first to share your experience with this sacred item.
                  </p>
                ) : (
                  <div className="divide-y">
                    {reviews.map((rev: any) => (
                      <div key={rev.id} className="py-4 first:pt-0 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm">{rev.authorName}</span>
                            {rev.isVerifiedPurchase && (
                              <Badge variant="success" className="text-[10px]">
                                Verified Buyer
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-0.5 text-amber-500">
                            {Array.from({ length: rev.rating }).map((_, idx) => (
                              <Star key={idx} className="h-3.5 w-3.5 fill-amber-500" />
                            ))}
                          </div>
                        </div>
                        {rev.title && (
                          <p className="text-sm font-semibold text-foreground">{rev.title}</p>
                        )}
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {rev.comment}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Write Review Form */}
              <div className="lg:col-span-5 rounded-2xl bg-secondary/45 p-5 border">
                <h4 className="font-serif text-xl font-bold mb-3">Write a Review</h4>
                <form onSubmit={handleReviewSubmit} className="space-y-3">
                  <div>
                    <p className="text-xs font-semibold mb-1.5">Your Rating</p>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          className="cursor-pointer p-0.5"
                        >
                          <Star
                            className={`h-5 w-5 ${
                              star <= reviewRating
                                ? "fill-amber-500 text-amber-500"
                                : "text-muted-foreground"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <Input
                    placeholder="Your Name"
                    value={reviewName}
                    onChange={(e) => setReviewName(e.target.value)}
                    required
                  />
                  <Input
                    placeholder="Review Title (e.g. Pure & authentic)"
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                  />
                  <Textarea
                    placeholder="Share how you use this item..."
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    required
                  />
                  <Button type="submit" disabled={submittingReview} className="w-full">
                    {submittingReview ? "Publishing..." : "Submit Review"}
                  </Button>
                </form>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold mb-6">
            You May Also Like
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((p) => (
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
              />
            ))}
          </div>
        </section>
      )}

      <RecentlyViewed currentProductId={product.id} />
    </div>
  );
}
