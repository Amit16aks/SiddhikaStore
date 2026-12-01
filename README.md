# Siddhika Store — Spiritual Items & Siddha Products E-Commerce Platform

A modern, full-stack e-commerce platform built with **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS v4**, **Prisma (PostgreSQL)**, **Auth.js v5**, **Zustand**, **Fuse.js**, and **Razorpay**—combining **Shopify's** effortless CMS & cart experience with **Amazon & Flipkart's** discovery, reviews, pincode delivery checker, COD, and order tracking.

---

## Key Features

### Storefront (Shopify + Amazon + Flipkart)
- **Live Typo-Tolerant Search & Autocomplete**: Powered by `Fuse.js` with instant product previews and trending spiritual searches.
- **Advanced Discovery Filters (`/products`)**: Filter by Category, Subcategory, Price Range slider & presets, Customer Star Ratings (`4★ & up`), Discount %, Purity Tags (`Lab Certified`, `Organic`, `Energized`), and In-Stock availability.
- **Rich Product Detail Pages (`/products/[id]`)**: Multi-image gallery, dynamic Variant selector (Bead Size, Weight, Height, Edition), 6-digit Indian Pincode delivery & COD checker, **Frequently Bought Together** 1-click bundle add, **Buy Now**, WhatsApp enquiry button, and real database **Customer Reviews**.
- **Cart & Wishlist Drawers**: Slide-out cart with **Free Pan-India Shipping (`₹999+`) progress bar**, plus persistent Wishlist with 1-click move-to-cart.
- **3-Step Checkout (`/checkout`)**: Saved address auto-fill, strict 10-digit phone & 6-digit pincode validation, Promo Codes (`SIDDHI10`, `SIDDHA15`, `WELCOME20`), **Sacred Gift Wrapping (`+₹49`)**, and **Razorpay Online (UPI/Cards)** + **Cash on Delivery (COD)**.
- **Order Tracking & GST Invoice (`/track-order` & `/orders/[id]`)**: Public guest order lookup, visual step-by-step delivery tracker, and printable GST invoice.

### Store Owner Admin CMS (`/admin`)
- Protected by role-based Auth (`ADMIN` role required).
- **Overview & Analytics**: Real-time revenue, order counts, low-stock variant alerts, and fulfillment status breakdown.
- **Products Manager**: Create/edit/delete products, variants, SKUs, stock, badges, benefits, and usage instructions.
- **Orders & Fulfillment**: Update order status, assign courier name & tracking AWB number, and inspect gift notes.
- **Merchandising CMS**: Manage Categories, Subcategories, Promo Codes, Hero Banners, Announcements, Reviews, Social Gallery, Footer Links, and Custom Pages.

---

## Quick Start (Local Development)

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env` and fill in your PostgreSQL `DATABASE_URL` (e.g., Supabase or Neon) and a secure `AUTH_SECRET`:
   ```bash
   cp .env.example .env
   ```

3. **Push Prisma schema & seed Siddhika Store catalog**
   ```bash
   npm run db:push
   npm run db:seed
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

### Default Seeded Credentials
- **Admin CMS (`/admin`)**: `admin@siddhikastore.com` / `SiddhikaAdmin@2026`
- **Customer Account (`/account`)**: `devotee@siddhikastore.com` / `Siddhika@2026`

---

## Production Deployment (Vercel + Supabase/Neon)

1. Create a free PostgreSQL database on **Supabase** or **Neon**.
2. Push this project to GitHub and import it into **Vercel**.
3. Set these Environment Variables in Vercel:
   - `DATABASE_URL` (PostgreSQL connection string)
   - `AUTH_SECRET` (`openssl rand -base64 32`)
   - `AUTH_URL` (your production URL, e.g. `https://siddhikastore.com`)
   - `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
   - `RESEND_API_KEY`, `EMAIL_FROM` (optional transactional emails)
   - `NEXT_PUBLIC_WHATSAPP_NUMBER` (e.g. `919876543210`)
4. Run `npx prisma db push && npm run db:seed` against your production database once.
5. Deploy!
