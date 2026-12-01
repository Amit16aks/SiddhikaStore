"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Search, ArrowUpRight, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn, formatCurrency } from "@/lib/utils";
import Fuse from "fuse.js";
import Link from "next/link";
import Image from "next/image";

const SEARCH_TERMS = [
  "Karungali Malai",
  "Nilavembu Chooranam",
  "Bhimseni Camphor",
  "5 Mukhi Rudraksha",
  "Sambrani Dhoop Cups",
  "Sri Chakra Meru",
];

const TRENDING_TAGS = ["Karungali", "Rudraksha", "Nilavembu", "Sambrani", "Brass Lamp", "Thailam"];

interface AnimatedSearchInputProps {
  value: string;
  onChange: (value: string) => void;
  products?: any[];
  className?: string;
  onSubmit?: () => void;
}

export function AnimatedSearchInput({
  value,
  onChange,
  products = [],
  className,
  onSubmit,
}: AnimatedSearchInputProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [text, setText] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (value.length > 0) return;
    const currentPhrase = SEARCH_TERMS[activeIndex];
    let timeout: NodeJS.Timeout;
    if (text.length < currentPhrase.length) {
      timeout = setTimeout(() => {
        setText(currentPhrase.slice(0, text.length + 1));
      }, 90);
    } else {
      timeout = setTimeout(() => {
        setActiveIndex((prev) => (prev + 1) % SEARCH_TERMS.length);
        setText("");
      }, 2400);
    }
    return () => clearTimeout(timeout);
  }, [text, activeIndex, value]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsFocused(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const suggestions = useMemo(() => {
    if (!value.trim() || products.length === 0) return [];
    const fuse = new Fuse(products, {
      keys: [
        { name: "name", weight: 0.65 },
        { name: "category.name", weight: 0.25 },
        { name: "tags", weight: 0.1 },
      ],
      threshold: 0.35,
      ignoreLocation: true,
    });
    return fuse
      .search(value.trim())
      .slice(0, 6)
      .map((r) => r.item);
  }, [value, products]);

  const showDropdown = isFocused && (value.trim().length > 0 || products.length > 0);

  return (
    <div ref={containerRef} className={cn("relative flex items-center", className)}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setIsFocused(false);
          onSubmit?.();
        }}
        className="w-full flex items-center relative"
      >
        <Input
          type="search"
          value={value}
          onFocus={() => setIsFocused(true)}
          onChange={(e) => {
            onChange(e.target.value);
            setIsFocused(true);
          }}
          className="w-full h-10 pr-10 pl-4 bg-secondary/70 border-border/80 rounded-full text-sm focus-visible:bg-card"
        />

        {value.length === 0 && (
          <div className="absolute inset-y-0 left-4 right-10 flex items-center pointer-events-none text-muted-foreground text-xs sm:text-sm overflow-hidden whitespace-nowrap">
            <span>Search&nbsp;</span>
            <div className="relative flex-1 h-full flex items-center">
              <AnimatePresence mode="popLayout">
                <motion.span
                  key={activeIndex}
                  initial={{ y: 14, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -14, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="inline-block whitespace-nowrap text-foreground/70 font-medium"
                >
                  {text}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>
        )}

        <button
          type="submit"
          aria-label="Search"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary z-10 cursor-pointer"
        >
          <Search className="h-4 w-4" />
        </button>
      </form>

      {/* Instant Amazon/Flipkart-style Autocomplete Dropdown */}
      {showDropdown && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-card border border-border rounded-2xl shadow-2xl z-50 overflow-hidden min-w-[280px] sm:min-w-[380px]">
          {value.trim().length === 0 ? (
            <div className="p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 mb-2.5">
                <Sparkles className="h-3.5 w-3.5 text-[#B8925A]" /> Popular Spiritual Searches
              </p>
              <div className="flex flex-wrap gap-1.5">
                {TRENDING_TAGS.map((tag) => (
                  <Link
                    key={tag}
                    href={`/products?search=${encodeURIComponent(tag)}`}
                    onClick={() => setIsFocused(false)}
                    className="px-3 py-1 rounded-full bg-secondary hover:bg-primary hover:text-primary-foreground text-xs font-medium transition-colors"
                  >
                    {tag}
                  </Link>
                ))}
              </div>
            </div>
          ) : suggestions.length > 0 ? (
            <div className="divide-y divide-border/60">
              {suggestions.map((prod) => (
                <Link
                  key={prod.id}
                  href={`/products/${prod.id}`}
                  onClick={() => setIsFocused(false)}
                  className="flex items-center gap-3 p-3 hover:bg-secondary/50 transition-colors"
                >
                  <div className="relative h-12 w-12 rounded-lg overflow-hidden bg-muted shrink-0 border">
                    <Image
                      src={prod.images?.[0] || "/images/prod-karungali.jpg"}
                      alt={prod.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{prod.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {prod.category?.name} •{" "}
                      <span className="font-semibold text-primary">
                        {formatCurrency(prod.price)}
                      </span>
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-muted-foreground shrink-0" />
                </Link>
              ))}
              <Link
                href={`/products?search=${encodeURIComponent(value.trim())}`}
                onClick={() => setIsFocused(false)}
                className="block p-2.5 text-center text-xs font-semibold text-primary bg-secondary/40 hover:bg-secondary transition-colors"
              >
                View all results for &ldquo;{value.trim()}&rdquo; →
              </Link>
            </div>
          ) : (
            <div className="p-5 text-center text-sm text-muted-foreground">
              No direct match for &ldquo;{value.trim()}&rdquo;. Press Enter to browse all products.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
