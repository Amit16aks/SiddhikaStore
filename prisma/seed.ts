import "dotenv/config";
import bcrypt from "bcryptjs";
import prisma from "../src/lib/prisma";
import {
  SEED_ANNOUNCEMENTS,
  SEED_CATEGORIES,
  SEED_FOOTER_SECTIONS,
  SEED_HERO_BANNERS,
  SEED_PAGES,
  SEED_PRODUCTS,
  SEED_PROMOS,
  SEED_REVIEWS,
} from "../src/lib/seed-data";

async function main() {
  console.log("🪔 Checking Siddhika Store database...");

  const existingCategories = await prisma.category.count();
  const existingUsers = await prisma.user.count();

  if (existingCategories > 0 && existingUsers > 0) {
    console.log("✅ Database already seeded. Skipping initial seed.");
    return;
  }

  console.log("🪔 Seeding Siddhika Store database...");

  // 1. Admin & Demo Customer Users
  const adminPassword = await bcrypt.hash("SiddhikaAdmin@2026", 10);
  const customerPassword = await bcrypt.hash("Siddhika@2026", 10);

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@siddhikastore.com" },
    update: { role: "ADMIN" },
    create: {
      email: "admin@siddhikastore.com",
      name: "Siddhika Store Admin",
      password: adminPassword,
      role: "ADMIN",
      phone: "9876543210",
    },
  });

  const customerUser = await prisma.user.upsert({
    where: { email: "devotee@siddhikastore.com" },
    update: {},
    create: {
      email: "devotee@siddhikastore.com",
      name: "Arjun Subramanian",
      password: customerPassword,
      role: "USER",
      phone: "9840011223",
    },
  });

  // 2. Announcements
  for (const ann of SEED_ANNOUNCEMENTS) {
    await prisma.announcement.upsert({
      where: { id: ann.id },
      update: { message: ann.message, isActive: ann.isActive, order: ann.order },
      create: ann,
    });
  }

  // 3. Hero Banners
  for (const banner of SEED_HERO_BANNERS) {
    await prisma.heroBanner.upsert({
      where: { id: banner.id },
      update: banner,
      create: banner,
    });
  }

  // 4. Categories & Subcategories
  for (const cat of SEED_CATEGORIES) {
    await prisma.category.upsert({
      where: { id: cat.id },
      update: {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        image: cat.image,
        order: cat.order,
        isActive: cat.isActive,
      },
      create: {
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        image: cat.image,
        order: cat.order,
        isActive: cat.isActive,
      },
    });

    for (const sub of cat.subcategories) {
      await prisma.subCategory.upsert({
        where: { id: sub.id },
        update: {
          name: sub.name,
          slug: sub.slug,
          order: sub.order,
          isActive: sub.isActive,
          categoryId: cat.id,
        },
        create: {
          id: sub.id,
          name: sub.name,
          slug: sub.slug,
          order: sub.order,
          isActive: sub.isActive,
          categoryId: cat.id,
        },
      });
    }
  }

  // 5. Products, Options & Variants
  for (const prod of SEED_PRODUCTS) {
    await prisma.product.upsert({
      where: { id: prod.id },
      update: {
        name: prod.name,
        slug: prod.slug,
        description: prod.description,
        details: prod.details,
        benefits: prod.benefits,
        price: prod.price,
        comparePrice: prod.comparePrice,
        badge: prod.badge,
        tags: prod.tags,
        isFeatured: prod.isFeatured,
        isBestSeller: prod.isBestSeller,
        isPublished: prod.isPublished,
        trackInventory: prod.trackInventory,
        isCustomizable: prod.isCustomizable,
        categoryId: prod.categoryId,
        subCategoryId: prod.subCategoryId,
        images: prod.images,
      },
      create: {
        id: prod.id,
        name: prod.name,
        slug: prod.slug,
        description: prod.description,
        details: prod.details,
        benefits: prod.benefits,
        price: prod.price,
        comparePrice: prod.comparePrice,
        badge: prod.badge,
        tags: prod.tags,
        isFeatured: prod.isFeatured,
        isBestSeller: prod.isBestSeller,
        isPublished: prod.isPublished,
        trackInventory: prod.trackInventory,
        isCustomizable: prod.isCustomizable,
        categoryId: prod.categoryId,
        subCategoryId: prod.subCategoryId,
        images: prod.images,
      },
    });

    for (const opt of prod.options) {
      await prisma.productOption.upsert({
        where: { id: opt.id },
        update: { name: opt.name, values: opt.values },
        create: {
          id: opt.id,
          productId: prod.id,
          name: opt.name,
          values: opt.values,
        },
      });
    }

    for (const variant of prod.variants) {
      await prisma.productVariant.upsert({
        where: { id: variant.id },
        update: {
          combinations: variant.combinations,
          price: variant.price,
          stock: variant.stock,
          sku: variant.sku,
        },
        create: {
          id: variant.id,
          productId: prod.id,
          combinations: variant.combinations,
          price: variant.price,
          stock: variant.stock,
          sku: variant.sku,
        },
      });
    }
  }

  // 6. Reviews
  for (const rev of SEED_REVIEWS) {
    await prisma.review.upsert({
      where: { id: rev.id },
      update: rev,
      create: rev,
    });
  }

  // 7. Promo Codes
  for (const promo of SEED_PROMOS) {
    await prisma.promoCode.upsert({
      where: { id: promo.id },
      update: promo,
      create: promo,
    });
  }

  // 8. CMS Pages
  for (const page of SEED_PAGES) {
    await prisma.page.upsert({
      where: { id: page.id },
      update: page,
      create: page,
    });
  }

  // 9. Footer Sections
  for (const sec of SEED_FOOTER_SECTIONS) {
    await prisma.footerSection.upsert({
      where: { id: sec.id },
      update: { title: sec.title, order: sec.order },
      create: { id: sec.id, title: sec.title, order: sec.order },
    });

    for (const link of sec.links) {
      await prisma.footerLink.upsert({
        where: { id: link.id },
        update: { label: link.label, url: link.url, order: link.order, footerSectionId: sec.id },
        create: { ...link, footerSectionId: sec.id },
      });
    }
  }

  // 10. Sample Address & Order for Demo User
  const existingOrders = await prisma.order.count();
  if (existingOrders === 0) {
    const addr = await prisma.address.create({
      data: {
        userId: customerUser.id,
        label: "Home",
        fullName: "Arjun Subramanian",
        phone: "9840011223",
        street: "42, Mylapore Tank Road, Near Kapaleeshwarar Temple",
        city: "Chennai",
        state: "Tamil Nadu",
        postalCode: "600004",
        country: "India",
        isDefault: true,
      },
    });

    await prisma.order.create({
      data: {
        orderNumber: "SID-10001",
        userId: customerUser.id,
        customerName: "Arjun Subramanian",
        customerEmail: "devotee@siddhikastore.com",
        customerPhone: "9840011223",
        status: "DELIVERED",
        paymentMethod: "RAZORPAY",
        paymentStatus: "PAID",
        paymentId: "pay_seed_10001",
        subtotalAmount: 1248,
        discountAmount: 0,
        shippingAmount: 0,
        totalAmount: 1248,
        courierName: "BlueDart Express",
        trackingNumber: "BD88412093IN",
        shippingAddressId: addr.id,
        items: {
          create: [
            {
              productId: "prod-karungali-mala",
              variantId: "v-k-8",
              variantName: "8mm",
              productName: "Original Karungali Malai (108 Beads Black Ebony)",
              productImage: "/images/prod-karungali.png",
              quantity: 1,
              priceAtPurchase: 899,
            },
            {
              productId: "prod-nilavembu-chooranam",
              variantId: "v-n-100",
              variantName: "100g Jar",
              productName: "Nilavembu Kudineer Chooranam (Classical Siddha Immunity Blend)",
              productImage: "/images/prod-nilavembu.png",
              quantity: 1,
              priceAtPurchase: 349,
            },
          ],
        },
      },
    });
  }

  console.log("✅ Seeded Siddhika Store successfully!");
  console.log(`   Admin Login: ${adminUser.email} / SiddhikaAdmin@2026`);
  console.log(`   Customer Login: ${customerUser.email} / Siddhika@2026`);
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
