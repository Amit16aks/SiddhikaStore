import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number | string) {
  const num = Number(amount) || 0;
  return `₹${num.toLocaleString("en-IN")}`;
}

export function getDiscountPercent(price: number, comparePrice?: number | null) {
  if (!comparePrice || comparePrice <= price) return 0;
  return Math.round(((comparePrice - price) / comparePrice) * 100);
}

export function getYouTubeEmbedUrl(url: string) {
  if (!url || typeof url !== "string") return null;

  if (url.includes("youtube.com/watch")) {
    try {
      const videoId = new URL(url).searchParams.get("v");
      if (videoId) return `https://www.youtube.com/embed/${videoId}`;
    } catch {
      return null;
    }
  }

  if (url.includes("youtu.be/")) {
    const videoId = url.split("youtu.be/")[1]?.split("?")[0];
    if (videoId) return `https://www.youtube.com/embed/${videoId}`;
  }

  if (url.includes("youtube.com/shorts/")) {
    const videoId = url.split("shorts/")[1]?.split("?")[0];
    if (videoId) return `https://www.youtube.com/embed/${videoId}`;
  }

  return null;
}

export function getInstagramEmbedUrl(url: string) {
  if (!url || typeof url !== "string") return null;
  if (!url.includes("instagram.com")) return null;

  try {
    const cleanUrl = url.split("?")[0];
    const id = cleanUrl.split("/").filter(Boolean).pop();
    if (id) {
      return `https://www.instagram.com/p/${id}/embed/`;
    }
  } catch {
    return null;
  }
  return null;
}

export function getSocialEmbedUrl(url: string) {
  return getYouTubeEmbedUrl(url) || getInstagramEmbedUrl(url) || url;
}

export function getWhatsAppUrl(message: string) {
  const phone = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919876543210";
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export const FREE_SHIPPING_THRESHOLD = 999;
export const STANDARD_SHIPPING_FEE = 79;
export const GIFT_WRAP_FEE = 49;

export function calculateShipping(subtotal: number): number {
  if (subtotal <= 0) return 0;
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
}
