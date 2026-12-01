"use server";

import prisma, { isDatabaseConfigured } from "@/lib/prisma";
import { SEED_HERO_BANNERS } from "@/lib/seed-data";
import { revalidatePath } from "next/cache";

export async function getActiveHeroBanners() {
  if (!isDatabaseConfigured()) return SEED_HERO_BANNERS;
  try {
    const banners = await prisma.heroBanner.findMany({
      where: { active: true },
      orderBy: { order: "asc" },
    });
    return banners.length > 0 ? banners : SEED_HERO_BANNERS;
  } catch {
    return SEED_HERO_BANNERS;
  }
}

export async function getHeroBanners() {
  if (!isDatabaseConfigured()) return SEED_HERO_BANNERS;
  try {
    return await prisma.heroBanner.findMany({ orderBy: { order: "asc" } });
  } catch {
    return SEED_HERO_BANNERS;
  }
}

export async function createHeroBanner(data: {
  badgeText?: string;
  title?: string;
  subtitle?: string;
  ctaText?: string;
  image: string;
  link?: string;
  order?: number;
  active?: boolean;
}) {
  const res = await prisma.heroBanner.create({
    data: {
      badgeText: data.badgeText,
      title: data.title,
      subtitle: data.subtitle,
      ctaText: data.ctaText || "Explore Collection",
      image: data.image,
      link: data.link,
      order: data.order ?? 0,
      active: data.active ?? true,
    },
  });
  revalidatePath("/");
  revalidatePath("/admin/hero-banners");
  return res;
}

export async function updateHeroBanner(
  id: string,
  data: Partial<{
    badgeText: string;
    title: string;
    subtitle: string;
    ctaText: string;
    image: string;
    link: string;
    order: number;
    active: boolean;
  }>
) {
  const res = await prisma.heroBanner.update({
    where: { id },
    data,
  });
  revalidatePath("/");
  revalidatePath("/admin/hero-banners");
  return res;
}

export async function deleteHeroBanner(id: string) {
  await prisma.heroBanner.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/admin/hero-banners");
}
