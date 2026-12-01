"use server";

import prisma, { isDatabaseConfigured } from "@/lib/prisma";
import { SEED_FOOTER_SECTIONS } from "@/lib/seed-data";
import { revalidatePath } from "next/cache";

export async function getFooterSections() {
  if (!isDatabaseConfigured()) return SEED_FOOTER_SECTIONS;
  try {
    const sections = await prisma.footerSection.findMany({
      include: { links: { orderBy: { order: "asc" } } },
      orderBy: { order: "asc" },
    });
    return sections.length > 0 ? sections : SEED_FOOTER_SECTIONS;
  } catch {
    return SEED_FOOTER_SECTIONS;
  }
}

export async function createFooterSection(title: string) {
  const count = await prisma.footerSection.count();
  const res = await prisma.footerSection.create({
    data: { title, order: count },
  });
  revalidatePath("/");
  revalidatePath("/admin/footer");
  return res;
}

export async function deleteFooterSection(id: string) {
  await prisma.footerSection.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/admin/footer");
}

export async function createFooterLink(footerSectionId: string, label: string, url: string) {
  const count = await prisma.footerLink.count({ where: { footerSectionId } });
  const res = await prisma.footerLink.create({
    data: { footerSectionId, label, url, order: count },
  });
  revalidatePath("/");
  revalidatePath("/admin/footer");
  return res;
}

export async function deleteFooterLink(id: string) {
  await prisma.footerLink.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/admin/footer");
}
