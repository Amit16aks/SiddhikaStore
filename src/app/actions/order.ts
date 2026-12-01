"use server";

import prisma, { isDatabaseConfigured } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import { calculateShipping, GIFT_WRAP_FEE } from "@/lib/utils";
import { SEED_PRODUCTS } from "@/lib/seed-data";

export async function getOrders() {
  if (!isDatabaseConfigured()) return [];
  try {
    const orders = await prisma.order.findMany({
      include: {
        user: true,
        shippingAddress: true,
        items: { include: { product: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return orders.map(serializeOrder);
  } catch {
    return [];
  }
}

export async function getUserOrders() {
  const session = await auth();
  if (!session?.user?.email || !isDatabaseConfigured()) return [];
  try {
    const orders = await prisma.order.findMany({
      where: {
        OR: [
          ...(session.user.id ? [{ userId: session.user.id }] : []),
          { customerEmail: session.user.email },
        ],
      },
      include: {
        shippingAddress: true,
        items: { include: { product: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return orders.map(serializeOrder);
  } catch {
    return [];
  }
}

export async function getOrderByLookup(orderNumberOrId: string, contact?: string) {
  if (!isDatabaseConfigured()) return null;
  try {
    const clean = orderNumberOrId.trim().toUpperCase();
    const order = await prisma.order.findFirst({
      where: {
        OR: [{ orderNumber: clean }, { id: orderNumberOrId.trim() }],
      },
      include: {
        shippingAddress: true,
        items: { include: { product: true } },
      },
    });
    if (!order) return null;
    if (contact) {
      const c = contact.trim().toLowerCase();
      const matchesEmail = order.customerEmail.toLowerCase() === c;
      const matchesPhone = order.customerPhone.replace(/\D/g, "").endsWith(c.replace(/\D/g, ""));
      if (!matchesEmail && !matchesPhone) return null;
    }
    return serializeOrder(order);
  } catch {
    return null;
  }
}

export async function getOrderById(id: string) {
  if (!isDatabaseConfigured()) return null;
  try {
    const order = await prisma.order.findFirst({
      where: { OR: [{ id }, { orderNumber: id }] },
      include: {
        shippingAddress: true,
        items: { include: { product: true } },
      },
    });
    return order ? serializeOrder(order) : null;
  } catch {
    return null;
  }
}

function serializeOrder(order: any) {
  return {
    ...order,
    subtotalAmount: Number(order.subtotalAmount),
    discountAmount: Number(order.discountAmount),
    shippingAmount: Number(order.shippingAmount),
    giftWrapFee: Number(order.giftWrapFee),
    totalAmount: Number(order.totalAmount),
    items: (order.items || []).map((it: any) => ({
      ...it,
      priceAtPurchase: Number(it.priceAtPurchase),
      product: it.product
        ? {
            ...it.product,
            price: Number(it.product.price),
            comparePrice: it.product.comparePrice ? Number(it.product.comparePrice) : null,
          }
        : null,
    })),
  };
}

export async function updateOrderStatus(
  id: string,
  status: string,
  trackingInfo?: { courierName?: string; trackingNumber?: string }
) {
  const order = await prisma.order.update({
    where: { id },
    data: {
      status: status as any,
      ...(trackingInfo?.courierName !== undefined
        ? { courierName: trackingInfo.courierName }
        : {}),
      ...(trackingInfo?.trackingNumber !== undefined
        ? { trackingNumber: trackingInfo.trackingNumber }
        : {}),
      ...(status === "DELIVERED" ? { paymentStatus: "PAID" } : {}),
    },
  });
  revalidatePath("/admin/orders");
  revalidatePath("/account");
  revalidatePath(`/orders/${id}`);
  return { ...order, totalAmount: Number(order.totalAmount) };
}

export async function cancelCustomerOrder(id: string) {
  const session = await auth();
  if (!session?.user?.email) {
    return { success: false, error: "Please sign in to cancel your order." };
  }
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) return { success: false, error: "Order not found." };
  if (
    order.customerEmail.toLowerCase() !== session.user.email.toLowerCase() &&
    order.userId !== session.user.id
  ) {
    return { success: false, error: "Unauthorized." };
  }
  if (!["PENDING", "CONFIRMED"].includes(order.status)) {
    return {
      success: false,
      error: "Orders already being processed or shipped cannot be cancelled online.",
    };
  }
  await prisma.order.update({
    where: { id },
    data: {
      status: "CANCELLED",
      paymentStatus: order.paymentStatus === "PAID" ? "REFUNDED" : order.paymentStatus,
    },
  });
  revalidatePath("/account");
  revalidatePath("/admin/orders");
  return { success: true };
}

export async function computeVerifiedTotals(
  items: { id: string; variantId?: string; quantity: number }[],
  promoCode?: string,
  giftWrap?: boolean
) {
  let subtotal = 0;
  const verifiedItems: {
    productId: string;
    variantId?: string;
    variantName?: string;
    productName: string;
    productImage?: string;
    quantity: number;
    priceAtPurchase: number;
  }[] = [];

  for (const item of items) {
    let unitPrice = 0;
    let productName = "Sacred Item";
    let productImage: string | undefined;
    let resolvedVariantId: string | undefined;
    let variantLabel: string | undefined;

    if (isDatabaseConfigured()) {
      const product = await prisma.product.findUnique({
        where: { id: item.id },
        include: { variants: true },
      });
      if (!product) throw new Error(`Product ${item.id} not found`);
      productName = product.name;
      productImage = product.images[0];
      unitPrice = Number(product.price);

      if (item.variantId && item.variantId !== "default") {
        const matchedVariant = product.variants.find(
          (v) =>
            v.id === item.variantId ||
            (v.combinations &&
              Object.values(v.combinations as Record<string, string>)
                .sort()
                .join(" / ") === item.variantId)
        );
        if (matchedVariant) {
          resolvedVariantId = matchedVariant.id;
          unitPrice = Number(matchedVariant.price);
          variantLabel = matchedVariant.combinations
            ? Object.values(matchedVariant.combinations as Record<string, string>).join(" / ")
            : item.variantId;
        } else {
          variantLabel = item.variantId;
        }
      }
    } else {
      const sp = SEED_PRODUCTS.find((p) => p.id === item.id);
      if (!sp) throw new Error(`Product ${item.id} not found`);
      productName = sp.name;
      productImage = sp.images[0];
      unitPrice = sp.price;
      variantLabel = item.variantId !== "default" ? item.variantId : undefined;
    }

    const qty = Math.max(1, Math.floor(item.quantity || 1));
    subtotal += unitPrice * qty;
    verifiedItems.push({
      productId: item.id,
      variantId: resolvedVariantId,
      variantName: variantLabel,
      productName,
      productImage,
      quantity: qty,
      priceAtPurchase: unitPrice,
    });
  }

  let discountAmount = 0;
  let appliedPromo: string | undefined;

  if (promoCode && promoCode.trim()) {
    const cleanCode = promoCode.trim().toUpperCase();
    if (isDatabaseConfigured()) {
      const promo = await prisma.promoCode.findUnique({ where: { code: cleanCode } });
      if (promo && promo.active) {
        const minAmt = promo.minOrderAmount ? Number(promo.minOrderAmount) : 0;
        if (subtotal >= minAmt) {
          discountAmount = Math.round((subtotal * promo.discountPercent) / 100);
          appliedPromo = promo.code;
        }
      }
    }
  }

  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const shippingAmount = calculateShipping(discountedSubtotal);
  const giftWrapFee = giftWrap ? GIFT_WRAP_FEE : 0;
  const totalAmount = discountedSubtotal + shippingAmount + giftWrapFee;

  return {
    verifiedItems,
    subtotalAmount: subtotal,
    discountAmount,
    appliedPromo,
    shippingAmount,
    giftWrapFee,
    totalAmount,
  };
}

export async function createOrder(payload: {
  shippingData: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    postalCode: string;
    saveAddress?: boolean;
  };
  items: { id: string; variantId?: string; quantity: number }[];
  promoCode?: string;
  giftWrap?: boolean;
  giftMessage?: string;
  paymentMethod: "RAZORPAY" | "COD" | "DEMO";
  paymentId?: string;
  razorpayOrderId?: string;
}) {
  try {
    const session = await auth();
    const {
      verifiedItems,
      subtotalAmount,
      discountAmount,
      appliedPromo,
      shippingAmount,
      giftWrapFee,
      totalAmount,
    } = await computeVerifiedTotals(payload.items, payload.promoCode, payload.giftWrap);

    const orderNumber = `SID-${Math.floor(10000 + Math.random() * 90000)}`;
    const customerName = `${payload.shippingData.firstName} ${payload.shippingData.lastName}`.trim();

    if (!isDatabaseConfigured()) {
      return {
        success: true,
        demoMode: true,
        order: {
          id: orderNumber,
          orderNumber,
          customerName,
          customerEmail: payload.shippingData.email,
          customerPhone: payload.shippingData.phone,
          status: "CONFIRMED",
          paymentMethod: payload.paymentMethod,
          paymentStatus: payload.paymentMethod === "COD" ? "PENDING" : "PAID",
          subtotalAmount,
          discountAmount,
          shippingAmount,
          giftWrapFee,
          totalAmount,
          items: verifiedItems,
          createdAt: new Date().toISOString(),
        },
      };
    }

    const address = await prisma.address.create({
      data: {
        userId: payload.shippingData.saveAddress && session?.user?.id ? session.user.id : null,
        fullName: customerName,
        phone: payload.shippingData.phone,
        street: payload.shippingData.address,
        city: payload.shippingData.city,
        state: payload.shippingData.state,
        postalCode: payload.shippingData.postalCode,
        country: "India",
      },
    });

    const order = await prisma.order.create({
      data: {
        orderNumber,
        userId: session?.user?.id || null,
        customerName,
        customerEmail: payload.shippingData.email,
        customerPhone: payload.shippingData.phone,
        status: "CONFIRMED",
        paymentMethod: payload.paymentMethod,
        paymentStatus: payload.paymentMethod === "COD" ? "PENDING" : "PAID",
        paymentId: payload.paymentId || null,
        razorpayOrderId: payload.razorpayOrderId || null,
        subtotalAmount,
        discountAmount,
        promoCode: appliedPromo || null,
        shippingAmount,
        giftWrap: Boolean(payload.giftWrap),
        giftWrapFee,
        giftMessage: payload.giftMessage || null,
        totalAmount,
        shippingAddressId: address.id,
        items: {
          create: verifiedItems,
        },
      },
      include: {
        shippingAddress: true,
        items: true,
      },
    });

    // Atomically decrement stock for tracked products
    for (const item of verifiedItems) {
      if (item.variantId) {
        const prod = await prisma.product.findUnique({ where: { id: item.productId } });
        if (prod?.trackInventory) {
          await prisma.productVariant.updateMany({
            where: { id: item.variantId, stock: { gte: item.quantity } },
            data: { stock: { decrement: item.quantity } },
          });
        }
      }
    }

    // Optional Resend confirmation email
    if (process.env.RESEND_API_KEY) {
      try {
        const { Resend } = await import("resend");
        const resend = new Resend(process.env.RESEND_API_KEY);
        const itemListHtml = verifiedItems
          .map(
            (i) =>
              `<li>${i.quantity}× ${i.productName}${i.variantName ? ` (${i.variantName})` : ""} — ₹${i.priceAtPurchase}</li>`
          )
          .join("");

        await resend.emails.send({
          from: process.env.EMAIL_FROM || "Siddhika Store <orders@resend.dev>",
          to: payload.shippingData.email,
          subject: `Order Confirmed — Siddhika Store (${order.orderNumber})`,
          html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #241C18;">
              <h2 style="color: #8B1226;">Namaskaram ${payload.shippingData.firstName},</h2>
              <p>Thank you for ordering from <strong>Siddhika Store</strong>. Your sacred order <strong>${order.orderNumber}</strong> is confirmed.</p>
              <ul>${itemListHtml}</ul>
              <p><strong>Subtotal:</strong> ₹${subtotalAmount}</p>
              ${discountAmount > 0 ? `<p><strong>Discount (${appliedPromo}):</strong> -₹${discountAmount}</p>` : ""}
              <p><strong>Shipping:</strong> ${shippingAmount === 0 ? "FREE" : `₹${shippingAmount}`}</p>
              ${giftWrapFee > 0 ? `<p><strong>Sacred Gift Wrapping:</strong> ₹${giftWrapFee}</p>` : ""}
              <p style="font-size: 18px;"><strong>Total:</strong> ₹${totalAmount} (${payload.paymentMethod})</p>
              <p>With reverence,<br/>Siddhika Store</p>
            </div>
          `,
        });
      } catch (emailErr) {
        console.error("Confirmation email skipped:", emailErr);
      }
    }

    revalidatePath("/admin/orders");
    revalidatePath("/admin");
    revalidatePath("/account");

    return { success: true, order: serializeOrder(order) };
  } catch (error) {
    console.error("Order creation failed:", error);
    return { success: false, error: "Failed to place order. Please try again." };
  }
}
