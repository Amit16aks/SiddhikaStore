"use server";

import prisma, { isDatabaseConfigured } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function subscribeNewsletter(email: string) {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes("@")) {
    return { success: false, error: "Please enter a valid email address." };
  }

  if (!isDatabaseConfigured()) {
    return {
      success: true,
      message: "Welcome to the Siddhika Circle! Check your inbox for blessing notes & 10% off (SIDDHI10).",
    };
  }

  try {
    await prisma.newsletterSubscriber.upsert({
      where: { email: cleanEmail },
      update: {},
      create: { email: cleanEmail },
    });
    revalidatePath("/admin/customers");
    return {
      success: true,
      message: "Subscribed! Use code SIDDHI10 for 10% off your first sacred order.",
    };
  } catch {
    return { success: false, error: "Subscription failed. Please try again." };
  }
}
