"use server";

import prisma, { isDatabaseConfigured } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

const FALLBACK_SOCIAL = [
  {
    id: "soc-1",
    url: "/images/cat-pooja.jpg",
    caption: "Evening Sandhya Aarati with Kumbakonam Brass Vilakku",
    link: "/products?category=pooja-essentials",
    type: "IMAGE",
    order: 0,
  },
  {
    id: "soc-2",
    url: "/images/cat-mala.jpg",
    caption: "Lab-certified 5 Mukhi Rudraksha & Original Karungali Malai",
    link: "/products?category=mala-rudraksha",
    type: "IMAGE",
    order: 1,
  },
  {
    id: "soc-3",
    url: "/images/cat-siddha.jpg",
    caption: "Small-batch Siddha Herbal Formulations in Amber Glass",
    link: "/products?category=siddha-wellness",
    type: "IMAGE",
    order: 2,
  },
  {
    id: "soc-4",
    url: "/images/cat-yantras.jpg",
    caption: "Consecrated Sri Chakra Maha Meru & Natural Sphatik Lingam",
    link: "/products?category=yantras-idols",
    type: "IMAGE",
    order: 3,
  },
];

export async function getSocialPosts() {
  if (!isDatabaseConfigured()) return FALLBACK_SOCIAL;
  try {
    const posts = await prisma.socialPost.findMany({ orderBy: { order: "asc" } });
    return posts.length > 0 ? posts : FALLBACK_SOCIAL;
  } catch {
    return FALLBACK_SOCIAL;
  }
}

export async function createSocialPost(data: {
  url: string;
  caption?: string;
  link?: string;
  type?: string;
}) {
  const count = await prisma.socialPost.count();
  const res = await prisma.socialPost.create({
    data: {
      url: data.url,
      caption: data.caption,
      link: data.link,
      type: data.type || "IMAGE",
      order: count,
    },
  });
  revalidatePath("/");
  revalidatePath("/admin/social");
  return res;
}

export async function deleteSocialPost(id: string) {
  await prisma.socialPost.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/admin/social");
}
