"use server";

import prisma, { isDatabaseConfigured } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

export async function submitProductReview(data: {
  productId: string;
  authorName: string;
  rating: number;
  title?: string;
  comment: string;
}) {
  if (!data.comment.trim() || data.rating < 1 || data.rating > 5) {
    return { success: false, error: "Please provide a rating (1-5) and review comment." };
  }

  if (!isDatabaseConfigured()) {
    return {
      success: true,
      review: {
        id: `rev-${Date.now()}`,
        ...data,
        isVerifiedPurchase: false,
        createdAt: new Date().toISOString(),
      },
    };
  }

  try {
    const session = await auth();
    let isVerifiedPurchase = false;
    if (session?.user?.id) {
      const priorOrder = await prisma.order.findFirst({
        where: {
          userId: session.user.id,
          items: { some: { productId: data.productId } },
        },
      });
      isVerifiedPurchase = Boolean(priorOrder);
    }

    const review = await prisma.review.create({
      data: {
        productId: data.productId,
        userId: session?.user?.id || null,
        authorName: data.authorName.trim() || session?.user?.name || "Verified Devotee",
        rating: Math.round(data.rating),
        title: data.title?.trim() || null,
        comment: data.comment.trim(),
        isVerifiedPurchase,
        isApproved: true,
      },
    });

    revalidatePath(`/products/${data.productId}`);
    revalidatePath("/products");
    return { success: true, review };
  } catch (err) {
    console.error("Failed to save review:", err);
    return { success: false, error: "Failed to submit review." };
  }
}

export async function getAllReviews() {
  if (!isDatabaseConfigured()) return [];
  try {
    return await prisma.review.findMany({
      include: { product: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    });
  } catch {
    return [];
  }
}

export async function toggleReviewApproval(id: string, isApproved: boolean) {
  await prisma.review.update({ where: { id }, data: { isApproved } });
  revalidatePath("/admin/reviews");
  revalidatePath("/products");
}

export async function deleteReview(id: string) {
  await prisma.review.delete({ where: { id } });
  revalidatePath("/admin/reviews");
  revalidatePath("/products");
}
