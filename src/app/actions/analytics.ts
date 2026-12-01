"use server";

import prisma, { isDatabaseConfigured } from "@/lib/prisma";
import { SEED_PRODUCTS } from "@/lib/seed-data";

export async function getAdminOverviewStats() {
  if (!isDatabaseConfigured()) {
    return {
      dbConnected: false,
      totalRevenue: 1248,
      totalOrders: 1,
      activeProducts: SEED_PRODUCTS.length,
      totalCustomers: 1,
      recentOrders: [],
      lowStockVariants: SEED_PRODUCTS.flatMap((p) =>
        p.variants
          .filter((v) => v.stock <= 10)
          .map((v) => ({
            id: v.id,
            productName: p.name,
            sku: v.sku,
            stock: v.stock,
            variantLabel: Object.values(v.combinations).join(" / "),
          }))
      ).slice(0, 6),
      ordersByStatus: [],
    };
  }

  try {
    const [orders, productCount, customerCount, lowStockVariants, recentOrders] =
      await Promise.all([
        prisma.order.findMany({
          select: { totalAmount: true, status: true, paymentStatus: true },
        }),
        prisma.product.count({ where: { isPublished: true } }),
        prisma.user.count(),
        prisma.productVariant.findMany({
          where: {
            stock: { lte: 10 },
            product: { trackInventory: true },
          },
          include: { product: { select: { name: true } } },
          orderBy: { stock: "asc" },
          take: 6,
        }),
        prisma.order.findMany({
          orderBy: { createdAt: "desc" },
          take: 6,
          include: { items: true },
        }),
      ]);

    const totalRevenue = orders
      .filter((o) => o.status !== "CANCELLED")
      .reduce((sum, o) => sum + Number(o.totalAmount), 0);

    const statusCounts: Record<string, number> = {};
    for (const o of orders) {
      statusCounts[o.status] = (statusCounts[o.status] || 0) + 1;
    }

    return {
      dbConnected: true,
      totalRevenue,
      totalOrders: orders.length,
      activeProducts: productCount,
      totalCustomers: customerCount,
      recentOrders: recentOrders.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        customerName: o.customerName,
        status: o.status,
        paymentMethod: o.paymentMethod,
        totalAmount: Number(o.totalAmount),
        createdAt: o.createdAt,
        itemCount: o.items.reduce((s, i) => s + i.quantity, 0),
      })),
      lowStockVariants: lowStockVariants.map((v) => ({
        id: v.id,
        productName: v.product.name,
        sku: v.sku || "N/A",
        stock: v.stock,
        variantLabel: v.combinations
          ? Object.values(v.combinations as Record<string, string>).join(" / ")
          : "Default",
      })),
      ordersByStatus: Object.entries(statusCounts).map(([status, count]) => ({
        status,
        count,
      })),
    };
  } catch {
    return {
      dbConnected: false,
      totalRevenue: 0,
      totalOrders: 0,
      activeProducts: SEED_PRODUCTS.length,
      totalCustomers: 0,
      recentOrders: [],
      lowStockVariants: [],
      ordersByStatus: [],
    };
  }
}
