"use server";

import prisma, { isDatabaseConfigured } from "@/lib/prisma";
import { SEED_CATEGORIES } from "@/lib/seed-data";
import { revalidatePath } from "next/cache";

export async function getCategories() {
  if (!isDatabaseConfigured()) return SEED_CATEGORIES;
  try {
    const cats = await prisma.category.findMany({
      include: {
        subcategories: { orderBy: { order: "asc" } },
        _count: { select: { products: true } },
      },
      orderBy: { order: "asc" },
    });
    return cats.length > 0 ? cats : SEED_CATEGORIES;
  } catch {
    return SEED_CATEGORIES;
  }
}

export async function getActiveCategories() {
  if (!isDatabaseConfigured()) return SEED_CATEGORIES;
  try {
    const cats = await prisma.category.findMany({
      where: { isActive: true },
      include: {
        subcategories: {
          where: { isActive: true },
          orderBy: { order: "asc" },
        },
        _count: { select: { products: true } },
      },
      orderBy: { order: "asc" },
    });
    return cats.length > 0 ? cats : SEED_CATEGORIES;
  } catch {
    return SEED_CATEGORIES;
  }
}

export async function createCategory(
  name: string,
  slug: string,
  image?: string,
  description?: string
) {
  try {
    const existing = await prisma.category.findUnique({ where: { slug } });
    if (existing) {
      return { success: false, error: "Category slug already exists." };
    }
    const count = await prisma.category.count();
    const result = await prisma.category.create({
      data: { name, slug, image, description, order: count },
    });
    revalidatePath("/admin/categories");
    revalidatePath("/");
    revalidatePath("/products");
    return { success: true, data: result };
  } catch {
    return { success: false, error: "Failed to create category." };
  }
}

export async function updateCategory(
  id: string,
  data: { name?: string; slug?: string; image?: string; description?: string; isActive?: boolean }
) {
  try {
    const result = await prisma.category.update({
      where: { id },
      data,
    });
    revalidatePath("/admin/categories");
    revalidatePath("/");
    revalidatePath("/products");
    return { success: true, data: result };
  } catch {
    return { success: false, error: "Failed to update category." };
  }
}

export async function deleteCategory(id: string) {
  try {
    await prisma.category.delete({ where: { id } });
    revalidatePath("/admin/categories");
    revalidatePath("/");
    revalidatePath("/products");
    return { success: true };
  } catch {
    return { success: false, error: "Cannot delete category that still contains products." };
  }
}

export async function createSubCategory(categoryId: string, name: string, slug: string) {
  try {
    const existing = await prisma.subCategory.findUnique({ where: { slug } });
    if (existing) {
      return { success: false, error: "Subcategory slug already exists." };
    }
    const count = await prisma.subCategory.count({ where: { categoryId } });
    const result = await prisma.subCategory.create({
      data: { categoryId, name, slug, order: count },
    });
    revalidatePath("/admin/categories");
    revalidatePath("/products");
    return { success: true, data: result };
  } catch {
    return { success: false, error: "Failed to create subcategory." };
  }
}

export async function deleteSubCategory(id: string) {
  try {
    await prisma.subCategory.delete({ where: { id } });
    revalidatePath("/admin/categories");
    revalidatePath("/products");
    return { success: true };
  } catch {
    return { success: false, error: "Failed to delete subcategory." };
  }
}
