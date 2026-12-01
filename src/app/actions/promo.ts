"use server";

import prisma, { isDatabaseConfigured } from "@/lib/prisma";
import { SEED_PROMOS } from "@/lib/seed-data";
import { revalidatePath } from "next/cache";

export async function getPromoCodes() {
  if (!isDatabaseConfigured()) return SEED_PROMOS;
  try {
    const promos = await prisma.promoCode.findMany({ orderBy: { createdAt: "desc" } });
    return promos.map((p) => ({
      ...p,
      minOrderAmount: p.minOrderAmount ? Number(p.minOrderAmount) : null,
    }));
  } catch {
    return SEED_PROMOS;
  }
}

export async function createPromoCode(
  code: string,
  discountPercent: number,
  minOrderAmount?: number
) {
  const result = await prisma.promoCode.create({
    data: {
      code: code.trim().toUpperCase(),
      discountPercent,
      minOrderAmount: minOrderAmount || null,
      active: true,
    },
  });
  revalidatePath("/admin/promos");
  return result;
}

export async function togglePromoCode(id: string, active: boolean) {
  const result = await prisma.promoCode.update({
    where: { id },
    data: { active },
  });
  revalidatePath("/admin/promos");
  return result;
}

export async function deletePromoCode(id: string) {
  await prisma.promoCode.delete({ where: { id } });
  revalidatePath("/admin/promos");
}

export async function validatePromoCode(code: string, subtotal = 0) {
  const cleanCode = code.trim().toUpperCase();
  if (!cleanCode) return { success: false, error: "Please enter a promo code" };

  if (!isDatabaseConfigured()) {
    const found = SEED_PROMOS.find((p) => p.code === cleanCode && p.active);
    if (!found) return { success: false, error: "Invalid promo code" };
    if (found.minOrderAmount && subtotal > 0 && subtotal < found.minOrderAmount) {
      return {
        success: false,
        error: `Minimum order of ₹${found.minOrderAmount} required for ${cleanCode}`,
      };
    }
    return {
      success: true,
      discount: found.discountPercent,
      minOrderAmount: found.minOrderAmount,
    };
  }

  try {
    const promo = await prisma.promoCode.findUnique({ where: { code: cleanCode } });
    if (!promo) return { success: false, error: "Promo code not found" };
    if (!promo.active) return { success: false, error: "This promo code is currently inactive" };

    const minOrder = promo.minOrderAmount ? Number(promo.minOrderAmount) : 0;
    if (minOrder > 0 && subtotal > 0 && subtotal < minOrder) {
      return {
        success: false,
        error: `Minimum order of ₹${minOrder} required for ${cleanCode}`,
      };
    }

    return {
      success: true,
      discount: promo.discountPercent,
      minOrderAmount: minOrder || null,
    };
  } catch {
    const found = SEED_PROMOS.find((p) => p.code === cleanCode && p.active);
    if (found) return { success: true, discount: found.discountPercent };
    return { success: false, error: "Could not validate promo code" };
  }
}
