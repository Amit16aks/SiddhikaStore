"use server";

import prisma, { isDatabaseConfigured } from "@/lib/prisma";
import { SEED_CATEGORIES, SEED_PRODUCTS, SEED_REVIEWS } from "@/lib/seed-data";
import { revalidatePath } from "next/cache";

function enrichFallbackProduct(prod: (typeof SEED_PRODUCTS)[number]) {
  const category = SEED_CATEGORIES.find((c) => c.id === prod.categoryId) || SEED_CATEGORIES[0];
  const subCategory =
    category.subcategories.find((s) => s.id === prod.subCategoryId) || null;
  const reviews = SEED_REVIEWS.filter((r) => r.productId === prod.id);
  const avgRating =
    reviews.length > 0
      ? Number((reviews.reduce((a, r) => a + r.rating, 0) / reviews.length).toFixed(1))
      : 4.8;

  return {
    ...prod,
    category,
    subCategory,
    reviews,
    avgRating,
    reviewCount: reviews.length || 12,
  };
}

function serializeProduct(p: any) {
  const reviews = (p.reviews || []).filter((r: any) => r.isApproved !== false);
  const avgRating =
    reviews.length > 0
      ? Number(
          (reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / reviews.length).toFixed(1)
        )
      : 4.8;

  return {
    ...p,
    price: Number(p.price),
    comparePrice: p.comparePrice ? Number(p.comparePrice) : null,
    variants: (p.variants || []).map((v: any) => ({
      ...v,
      price: Number(v.price),
    })),
    reviews,
    avgRating,
    reviewCount: reviews.length,
  };
}

export async function getProducts(options?: { includeHidden?: boolean }) {
  if (!isDatabaseConfigured()) {
    return SEED_PRODUCTS.map(enrichFallbackProduct);
  }

  try {
    const whereClause: any = options?.includeHidden
      ? {}
      : {
          isPublished: true,
          category: { isActive: true },
          AND: [
            {
              OR: [{ publishAt: null }, { publishAt: { lte: new Date() } }],
            },
            {
              OR: [{ subCategoryId: null }, { subCategory: { isActive: true } }],
            },
          ],
        };

    const products = await prisma.product.findMany({
      where: whereClause,
      include: {
        category: true,
        subCategory: true,
        variants: true,
        options: true,
        reviews: {
          where: { isApproved: true },
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    if (products.length === 0 && !options?.includeHidden) {
      return SEED_PRODUCTS.map(enrichFallbackProduct);
    }

    return products.map(serializeProduct);
  } catch {
    return SEED_PRODUCTS.map(enrichFallbackProduct);
  }
}

export async function getProduct(idOrSlug: string) {
  if (!isDatabaseConfigured()) {
    const found = SEED_PRODUCTS.find(
      (p) => p.id === idOrSlug || p.slug === idOrSlug
    );
    return found ? enrichFallbackProduct(found) : null;
  }

  try {
    const p = await prisma.product.findFirst({
      where: {
        OR: [{ id: idOrSlug }, { slug: idOrSlug }],
      },
      include: {
        category: true,
        subCategory: true,
        variants: true,
        options: true,
        reviews: {
          where: { isApproved: true },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!p) {
      const fallback = SEED_PRODUCTS.find(
        (fp) => fp.id === idOrSlug || fp.slug === idOrSlug
      );
      return fallback ? enrichFallbackProduct(fallback) : null;
    }

    return serializeProduct(p);
  } catch {
    const found = SEED_PRODUCTS.find(
      (p) => p.id === idOrSlug || p.slug === idOrSlug
    );
    return found ? enrichFallbackProduct(found) : null;
  }
}

export type ProductOptionInput = {
  name: string;
  values: string[];
};

export type ProductVariantInput = {
  combinations?: Record<string, string>;
  price: number;
  stock: number;
  sku?: string;
  image?: string;
};

export async function createProduct(data: {
  name: string;
  slug?: string;
  description: string;
  details?: string;
  benefits?: string[];
  price: number;
  comparePrice?: number | null;
  badge?: string;
  tags?: string[];
  isFeatured?: boolean;
  isBestSeller?: boolean;
  isPublished?: boolean;
  trackInventory?: boolean;
  isCustomizable?: boolean;
  categoryId: string;
  subCategoryId?: string | null;
  images: string[];
  stock: number;
  options?: ProductOptionInput[];
  variants?: ProductVariantInput[];
}) {
  const slug =
    data.slug ||
    `${data.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")}-${Date.now().toString(36)}`;

  const product = await prisma.product.create({
    data: {
      name: data.name,
      slug,
      description: data.description,
      details: data.details,
      benefits: data.benefits || [],
      price: data.price,
      comparePrice: data.comparePrice || null,
      badge: data.badge || null,
      tags: data.tags || [],
      isFeatured: data.isFeatured ?? false,
      isBestSeller: data.isBestSeller ?? false,
      isPublished: data.isPublished ?? true,
      trackInventory: data.trackInventory ?? true,
      isCustomizable: data.isCustomizable ?? false,
      categoryId: data.categoryId,
      subCategoryId: data.subCategoryId || null,
      images: data.images.length > 0 ? data.images : ["/images/prod-karungali.jpg"],
      options:
        data.options && data.options.length > 0
          ? {
              create: data.options.map((opt) => ({
                name: opt.name,
                values: opt.values,
              })),
            }
          : undefined,
      variants: {
        create:
          data.variants && data.variants.length > 0
            ? data.variants.map((v) => ({
                combinations: v.combinations || undefined,
                price: v.price,
                stock: v.stock,
                sku: v.sku || undefined,
                image: v.image || undefined,
              }))
            : [
                {
                  price: data.price,
                  stock: data.stock,
                },
              ],
      },
    },
  });

  revalidatePath("/admin/products");
  revalidatePath("/products");
  revalidatePath("/");
  return { ...product, price: Number(product.price) };
}

export async function updateProduct(
  id: string,
  data: Partial<{
    name: string;
    description: string;
    details: string;
    benefits: string[];
    price: number;
    comparePrice: number | null;
    badge: string;
    tags: string[];
    isFeatured: boolean;
    isBestSeller: boolean;
    isPublished: boolean;
    trackInventory: boolean;
    isCustomizable: boolean;
    categoryId: string;
    subCategoryId: string | null;
    images: string[];
    stock: number;
    options: ProductOptionInput[];
    variants: ProductVariantInput[];
  }>
) {
  const product = await prisma.product.update({
    where: { id },
    data: {
      name: data.name,
      description: data.description,
      details: data.details,
      benefits: data.benefits,
      price: data.price,
      comparePrice: data.comparePrice,
      badge: data.badge,
      tags: data.tags,
      isFeatured: data.isFeatured,
      isBestSeller: data.isBestSeller,
      isPublished: data.isPublished,
      trackInventory: data.trackInventory,
      isCustomizable: data.isCustomizable,
      categoryId: data.categoryId,
      subCategoryId: data.subCategoryId === undefined ? undefined : data.subCategoryId || null,
      images: data.images,
    },
  });

  if (data.options) {
    await prisma.productOption.deleteMany({ where: { productId: id } });
    if (data.options.length > 0) {
      await prisma.productOption.createMany({
        data: data.options.map((o) => ({
          productId: id,
          name: o.name,
          values: o.values,
        })),
      });
    }
  }

  if (data.variants && data.variants.length > 0) {
    await prisma.productVariant.deleteMany({ where: { productId: id } });
    await prisma.productVariant.createMany({
      data: data.variants.map((v) => ({
        productId: id,
        combinations: v.combinations || undefined,
        price: v.price,
        stock: v.stock,
        sku: v.sku || undefined,
        image: v.image || undefined,
      })),
    });
  } else if (data.stock !== undefined) {
    const firstVar = await prisma.productVariant.findFirst({ where: { productId: id } });
    if (firstVar) {
      await prisma.productVariant.update({
        where: { id: firstVar.id },
        data: { stock: data.stock, price: data.price ?? firstVar.price },
      });
    }
  }

  revalidatePath("/admin/products");
  revalidatePath(`/products/${id}`);
  revalidatePath("/products");
  revalidatePath("/");
  return { ...product, price: Number(product.price) };
}

export async function deleteProduct(id: string) {
  await prisma.product.delete({ where: { id } });
  revalidatePath("/admin/products");
  revalidatePath("/products");
  revalidatePath("/");
}

export async function syncCartPrices(
  items: { id: string; variantId?: string }[]
): Promise<{ id: string; variantId?: string; price: number | null }[]> {
  if (!isDatabaseConfigured()) {
    return items.map((item) => {
      const p = SEED_PRODUCTS.find((sp) => sp.id === item.id);
      if (!p) return { ...item, price: null };
      const v = p.variants.find((vr) => vr.id === item.variantId);
      return { ...item, price: v ? v.price : p.price };
    });
  }

  try {
    return await Promise.all(
      items.map(async (item) => {
        if (item.variantId && item.variantId !== "default") {
          const v = await prisma.productVariant.findUnique({ where: { id: item.variantId } });
          if (v) return { ...item, price: Number(v.price) };
        }
        const p = await prisma.product.findUnique({ where: { id: item.id } });
        return { ...item, price: p ? Number(p.price) : null };
      })
    );
  } catch {
    return items.map((item) => ({ ...item, price: null }));
  }
}
