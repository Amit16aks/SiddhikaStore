"use server";

import prisma, { isDatabaseConfigured } from "@/lib/prisma";
import { SEED_ANNOUNCEMENTS } from "@/lib/seed-data";
import { revalidatePath } from "next/cache";

export async function getActiveAnnouncements() {
  if (!isDatabaseConfigured()) return SEED_ANNOUNCEMENTS;
  try {
    const rows = await prisma.announcement.findMany({
      where: { isActive: true },
      orderBy: { order: "asc" },
    });
    return rows.length > 0 ? rows : SEED_ANNOUNCEMENTS;
  } catch {
    return SEED_ANNOUNCEMENTS;
  }
}

export async function getAnnouncements() {
  if (!isDatabaseConfigured()) return SEED_ANNOUNCEMENTS;
  try {
    return await prisma.announcement.findMany({ orderBy: { order: "asc" } });
  } catch {
    return SEED_ANNOUNCEMENTS;
  }
}

export async function createAnnouncement(message: string) {
  const count = await prisma.announcement.count();
  const res = await prisma.announcement.create({
    data: { message, isActive: true, order: count },
  });
  revalidatePath("/");
  revalidatePath("/admin");
  return res;
}

export async function toggleAnnouncement(id: string, isActive: boolean) {
  const res = await prisma.announcement.update({
    where: { id },
    data: { isActive },
  });
  revalidatePath("/");
  revalidatePath("/admin");
  return res;
}

export async function deleteAnnouncement(id: string) {
  await prisma.announcement.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/admin");
}
