"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ShieldCheck,
  Truck,
  Sparkles,
  Leaf,
  Award,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ProductCard from "@/components/ProductCard";
import BrandLoader from "@/components/BrandLoader";
import { getProducts } from "@/app/actions/product";
import { getActiveCategories } from "@/app/actions/category";
import { getSocialPosts } from "@/app/actions/social";
import { getActiveHeroBanners } from "@/app/actions/heroBanner";
import { subscribeNewsletter } from "@/app/actions/newsletter";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function HomePage() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [socialPosts, setSocialPosts] = useState<any[]>([]);
  const [heroBanners, setHeroBanners] = useState<any[]>([]);
  const [activeSlide, setActiveSlide] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribing, setSubscribing] = useState(false);

  useEffect(() => {
    async function loadData() {
      const [prods, cats, social, banners] = await Promise.all([
        getProducts(),
        getActiveCategories(),
        getSocialPosts(),
        getActiveHeroBanners(),
      ]);
      setProducts(prods);
      setCategories(cats);
      setSocialPosts(social);
      setHeroBanners(banners);
      setIsLoading(false);
    }
    loadData();
  }, []);

  useEffect(() => {
    if (heroBanners.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroBanners.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [heroBanners.length]);

  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 4);
  const featuredProducts = (
    products.filter((p) => p.isFeatured).length >= 4
      ? products.filter((p) => p.isFeatured)
      : products
  ).slice(0, 8);

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubscribing(true);
    const res = await subscribeNewsletter(newsletterEmail);
    setSubscribing(false);
    if (res.success) {
      toast.success(res.message);
      setNewsletterEmail("");
    } else {
      toast.error(res.error);
    }
  };

  if (isLoading) {
    return <BrandLoader />;
  }

  return (
    <div className="flex flex-col gap-16 md:gap-20 pb-20">
      {/* Hero Carousel Section */}
      <section className="relative w-full overflow-hidden bg-[#241C18]">
        {heroBanners.length > 0 && (
          <div className="relative h-[68vh] min-h-[460px] max-h-[680px] w-full">
            {heroBanners.map((banner, idx) => (
              <div
                key={banner.id}
                className={`absolute inset-0 transition-opacity duration-1000 ${
                  idx === activeSlide ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
                }`}
              >
                <Image
                  src={banner.image}
                  alt={banner.title || "Siddhika Store"}
                  fill
                  className="object-cover brightness-[0.62]"
                  priority={idx === 0}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
                <div className="relative z-10 container mx-auto h-full px-4 sm:px-6 lg:px-8 flex flex-col justify-center items-start max-w-6xl">
                  {banner.badgeText && (
                    <Badge
                      variant="gold"
                      className="mb-4 px-3.5 py-1 text-[11px] tracking-[0.2em] uppercase"
                    >
                      <Sparkles className="h-3 w-3 mr-1.5" />
                      {banner.badgeText}
                    </Badge>
                  )}
                  {banner.title && (
                    <motion.h1
                      key={`title-${activeSlide}`}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6 }}
                      className="font-serif text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white leading-[1.08] max-w-3xl"
                    >
                      {banner.title.split("\n").map((line: string, i: number) => (
                        <span key={i} className="block">
                          {line}
                        </span>
                      ))}
                    </motion.h1>
                  )}
                  {banner.subtitle && (
                    <motion.p
                      key={`sub-${activeSlide}`}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: 0.15 }}
                      className="mt-4 sm:mt-5 text-sm sm:text-base md:text-lg text-white/90 max-w-xl leading-relaxed"
                    >
                      {banner.subtitle}
                    </motion.p>
                  )}
                  <div className="mt-7 flex flex-wrap gap-3">
                    <Link href={banner.link || "/products"}>
                      <Button size="lg" className="rounded-full px-7 shadow-lg">
                        {banner.ctaText || "Explore Collection"}
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Link href="/products?category=siddha-wellness">
                      <Button
                        size="lg"
                        variant="outline"
                        className="rounded-full px-6 bg-white/10 text-white border-white/40 hover:bg-white hover:text-foreground backdrop-blur"
                      >
                        Shop Siddha Remedies
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            ))}

            {heroBanners.length > 1 && (
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
                {heroBanners.map((b, idx) => (
                  <button
                    key={b.id}
                    type="button"
                    aria-label={`Slide ${idx + 1}`}
                    onClick={() => setActiveSlide(idx)}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === activeSlide ? "w-8 bg-[#B8925A]" : "w-2 bg-white/50 hover:bg-white"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Value Propositions */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 rounded-2xl border bg-card p-6 shadow-sm">
          <div className="flex items-center gap-3.5">
            <div className="rounded-xl bg-primary/10 p-3 text-primary shrink-0">
              <Leaf className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold">Authentic Siddha Purity</h3>
              <p className="text-xs text-muted-foreground">Classical Agastya formulations</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="rounded-xl bg-[#B8925A]/15 p-3 text-[#8B6A3A] shrink-0">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold">Lab-Certified Malas</h3>
              <p className="text-xs text-muted-foreground">Natural Karungali &amp; Rudraksha</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="rounded-xl bg-primary/10 p-3 text-primary shrink-0">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold">Free Shipping ₹999+</h3>
              <p className="text-xs text-muted-foreground">Express Pan-India &amp; COD</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-700 shrink-0">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold">100% Secure Checkout</h3>
              <p className="text-xs text-muted-foreground">Razorpay UPI, Cards &amp; COD</p>
            </div>
          </div>
        </div>
      </section>

      {/* Shop by Category */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B8925A]">
              Curated Sacred Departments
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold mt-1">
              Shop by Category
            </h2>
          </div>
          <Link
            href="/products"
            className="group flex items-center text-sm font-semibold text-primary hover:underline"
          >
            View All <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/products?category=${category.slug}`}
              className="group relative aspect-[3/4] overflow-hidden rounded-2xl border bg-muted shadow-xs"
            >
              <Image
                src={category.image || "/images/cat-siddha.jpg"}
                alt={category.name}
                fill
                sizes="(max-width: 768px) 50vw, 20vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                <h3 className="font-serif text-lg sm:text-xl font-bold leading-tight">
                  {category.name}
                </h3>
                <p className="text-xs text-white/80 mt-1 flex items-center gap-1">
                  Explore <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Best Sellers & Sacred Deals */}
      {bestSellers.length > 0 && (
        <section className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
                Most Loved by Devotees
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold mt-1">
                Best Sellers &amp; Sacred Deals
              </h2>
            </div>
            <Link
              href="/products?sort=popular"
              className="group flex items-center text-sm font-semibold text-primary hover:underline"
            >
              See All <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {bestSellers.map((product) => (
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
        </section>
      )}

      {/* Editorial Siddha Heritage Banner */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-3xl border bg-[#241C18] text-white shadow-xl">
          <div className="lg:col-span-6 relative min-h-[300px] lg:min-h-[420px]">
            <Image
              src="/images/hero-2.jpg"
              alt="Siddha Herbal Apothecary"
              fill
              className="object-cover"
            />
          </div>
          <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center space-y-5">
            <Badge variant="gold" className="w-fit uppercase tracking-[0.18em] text-[10px]">
              The Siddhika Promise
            </Badge>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold leading-tight">
              Rooted in Classical Tamil Siddha Wisdom
            </h2>
            <p className="text-sm sm:text-base text-white/80 leading-relaxed">
              Every herbal formulation, brass lamp, and prayer mala in our sanctuary honors
              generations of traditional knowledge—free from synthetic dyes, charcoal fillers,
              or shortcuts.
            </p>
            <ul className="space-y-2 text-sm text-white/90">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#B8925A] shrink-0" />
                Wild-harvested herbs stone-milled in small batches
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#B8925A] shrink-0" />
                Water-test verified natural Karungali heartwood
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#B8925A] shrink-0" />
                Direct WhatsApp guidance for custom pooja &amp; bulk kits
              </li>
            </ul>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link href="/pages/siddha-heritage">
                <Button variant="gold" className="rounded-full px-6">
                  Read Our Purity Pledge
                </Button>
              </Link>
              <Link href="/products">
                <Button
                  variant="outline"
                  className="rounded-full px-6 border-white/30 text-white hover:bg-white hover:text-foreground"
                >
                  Browse All Items
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Collection */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B8925A]">
              Handpicked Essentials
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold mt-1">
              Featured Spiritual &amp; Siddha Collection
            </h2>
          </div>
          <Link
            href="/products"
            className="group flex items-center text-sm font-semibold text-primary hover:underline"
          >
            Shop All <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {featuredProducts.map((product) => (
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
      </section>

      {/* Community Sanctuary Gallery */}
      {socialPosts.length > 0 && (
        <section className="bg-secondary/50 py-16 border-y">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-10">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
                #SiddhikaSanctuary
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold mt-1">
                Sacred Moments in Your Homes
              </h2>
              <p className="text-sm text-muted-foreground mt-2 max-w-xl mx-auto">
                Explore how devotees integrate our lamps, malas, and Siddha remedies into daily
                sadhana.
              </p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {socialPosts.slice(0, 4).map((post) => (
                <Link
                  key={post.id}
                  href={post.link || "/products"}
                  className="group relative aspect-[3/4] rounded-2xl overflow-hidden border bg-card shadow-sm"
                >
                  <Image
                    src={post.url}
                    alt={post.caption || "Siddhika Community"}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent flex items-end p-4">
                    <p className="text-xs sm:text-sm text-white font-medium line-clamp-2">
                      {post.caption || "Explore Collection →"}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Newsletter Banner */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#B8925A]/40 bg-gradient-to-br from-[#8B1226] to-[#590B18] px-6 py-12 md:py-16 text-center text-white shadow-xl">
          <Sparkles className="h-7 w-7 mx-auto text-[#E5C68D] mb-3" />
          <h2 className="font-serif text-3xl sm:text-4xl font-bold">
            Join the Siddhika Circle
          </h2>
          <p className="mt-3 text-sm sm:text-base text-white/85 max-w-lg mx-auto">
            Receive seasonal Siddha wellness guides, Ekadashi &amp; Pournami ritual notes, and
            an instant <strong>10% welcome gift</strong>.
          </p>
          <form
            onSubmit={handleNewsletterSubmit}
            className="mt-7 flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
          >
            <input
              type="email"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              required
              className="flex-1 rounded-full px-5 py-3 bg-white text-foreground text-sm outline-none focus:ring-2 focus:ring-[#B8925A]"
            />
            <Button
              type="submit"
              size="lg"
              variant="gold"
              disabled={subscribing}
              className="rounded-full px-7 font-semibold"
            >
              {subscribing ? "Joining..." : "Subscribe →"}
            </Button>
          </form>
        </div>
      </section>
    </div>
  );
}
