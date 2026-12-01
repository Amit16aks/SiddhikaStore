"use server";

import prisma, { isDatabaseConfigured } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

export async function registerUser(formData: FormData) {
  try {
    const email = (formData.get("email") as string)?.trim().toLowerCase();
    const password = formData.get("password") as string;
    const name = (formData.get("name") as string)?.trim();
    const phone = (formData.get("phone") as string)?.trim();

    if (!email || !password) {
      return { error: "Email and password are required" };
    }
    if (password.length < 6) {
      return { error: "Password must be at least 6 characters" };
    }
    if (!isDatabaseConfigured()) {
      return {
        error:
          "Database not connected yet. Use demo login (devotee@siddhikastore.com / Siddhika@2026) or configure DATABASE_URL in .env.",
      };
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return { error: "An account with this email already exists" };
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name: name || "Siddhika Devotee",
        phone: phone || null,
        role: "USER",
      },
    });

    return { success: true };
  } catch (error) {
    console.error("Registration error:", error);
    return { error: "Something went wrong during registration" };
  }
}

export async function getUserAddresses() {
  const session = await auth();
  if (!session?.user?.id || !isDatabaseConfigured()) return [];
  try {
    return await prisma.address.findMany({
      where: { userId: session.user.id },
      orderBy: { isDefault: "desc" },
    });
  } catch {
    return [];
  }
}

export async function saveUserAddress(data: {
  label?: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  isDefault?: boolean;
}) {
  const session = await auth();
  if (!session?.user?.id || !isDatabaseConfigured()) {
    return { success: false, error: "Sign in required" };
  }
  if (data.isDefault) {
    await prisma.address.updateMany({
      where: { userId: session.user.id },
      data: { isDefault: false },
    });
  }
  const addr = await prisma.address.create({
    data: {
      userId: session.user.id,
      label: data.label || "Home",
      fullName: data.fullName,
      phone: data.phone,
      street: data.street,
      city: data.city,
      state: data.state,
      postalCode: data.postalCode,
      country: "India",
      isDefault: data.isDefault ?? false,
    },
  });
  revalidatePath("/account");
  revalidatePath("/checkout");
  return { success: true, data: addr };
}

export async function deleteUserAddress(id: string) {
  const session = await auth();
  if (!session?.user?.id || !isDatabaseConfigured()) return;
  await prisma.address.deleteMany({
    where: { id, userId: session.user.id },
  });
  revalidatePath("/account");
}

export async function getAllCustomers() {
  if (!isDatabaseConfigured()) return [];
  try {
    const users = await prisma.user.findMany({
      include: {
        _count: { select: { orders: true } },
        orders: { select: { totalAmount: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      role: u.role,
      createdAt: u.createdAt,
      orderCount: u._count.orders,
      totalSpent: u.orders.reduce((s, o) => s + Number(o.totalAmount), 0),
    }));
  } catch {
    return [];
  }
}
