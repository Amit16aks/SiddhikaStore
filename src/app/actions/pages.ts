"use server";

import prisma, { isDatabaseConfigured } from "@/lib/prisma";
import { SEED_PAGES } from "@/lib/seed-data";
import { revalidatePath } from "next/cache";

export async function getPages() {
  if (!isDatabaseConfigured()) return SEED_PAGES;
  try {
    const pages = await prisma.page.findMany({ orderBy: { title: "asc" } });
    return pages.length > 0 ? pages : SEED_PAGES;
  } catch {
    return SEED_PAGES;
  }
}

export async function getPageBySlug(slug: string) {
  if (!isDatabaseConfigured()) {
    return SEED_PAGES.find((p) => p.slug === slug) || null;
  }
  try {
    const page = await prisma.page.findUnique({ where: { slug } });
    if (page) return page;
    return SEED_PAGES.find((p) => p.slug === slug) || null;
  } catch {
    return SEED_PAGES.find((p) => p.slug === slug) || null;
  }
}

export async function upsertPage(data: {
  slug: string;
  title: string;
  content: string;
  isActive?: boolean;
}) {
  const cleanSlug = data.slug
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/(^-|-$)/g, "");
  const res = await prisma.page.upsert({
    where: { slug: cleanSlug },
    update: {
      title: data.title,
      content: data.content,
      isActive: data.isActive ?? true,
    },
    create: {
      slug: cleanSlug,
      title: data.title,
      content: data.content,
      isActive: data.isActive ?? true,
    },
  });
  revalidatePath(`/pages/${cleanSlug}`);
  revalidatePath("/admin/pages");
  return res;
}

export async function deletePage(id: string) {
  await prisma.page.delete({ where: { id } });
  revalidatePath("/admin/pages");
}
