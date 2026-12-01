import Link from "next/link";
import Image from "next/image";
import { Mail, Phone, MapPin, ShieldCheck } from "lucide-react";
import { FaInstagram, FaFacebook, FaWhatsapp } from "react-icons/fa";
import { getFooterSections } from "@/app/actions/footer";

export default async function Footer() {
  const sections = await getFooterSections();

  return (
    <footer className="w-full border-t bg-[#F2ECE1]/70 mt-auto">
      <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="flex flex-col gap-4">
            <Link href="/" className="flex items-center gap-3">
              <div className="relative h-12 w-12 rounded-full overflow-hidden border border-[#B8925A]/50 bg-[#F7F1E7]">
                <Image
                  src="/logo.jpeg"
                  alt="Siddhika Store Logo"
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <p className="font-serif text-xl font-bold tracking-wide text-primary leading-none">
                  SIDDHIKA
                </p>
                <p className="text-[10px] tracking-[0.26em] uppercase text-muted-foreground font-semibold mt-0.5">
                  Store
                </p>
              </div>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Authentic Siddha herbal formulations, lab-certified Rudraksha &amp; Karungali
              malas, Kumbakonam temple brass, and pure pooja essentials crafted with reverence.
            </p>
            <div className="flex gap-3 mt-1">
              <Link
                href="https://instagram.com"
                target="_blank"
                aria-label="Instagram"
                className="h-9 w-9 rounded-full bg-card border flex items-center justify-center text-foreground hover:text-primary hover:border-primary transition-colors"
              >
                <FaInstagram className="h-4 w-4" />
              </Link>
              <Link
                href="https://facebook.com"
                target="_blank"
                aria-label="Facebook"
                className="h-9 w-9 rounded-full bg-card border flex items-center justify-center text-foreground hover:text-primary hover:border-primary transition-colors"
              >
                <FaFacebook className="h-4 w-4" />
              </Link>
              <Link
                href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919876543210"}`}
                target="_blank"
                aria-label="WhatsApp"
                className="h-9 w-9 rounded-full bg-card border flex items-center justify-center text-foreground hover:text-emerald-600 hover:border-emerald-600 transition-colors"
              >
                <FaWhatsapp className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Dynamic Footer Columns */}
          {sections.map((section) => (
            <div key={section.id}>
              <h3 className="text-xs font-bold uppercase tracking-[0.15em] text-primary">
                {section.title}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {section.links.map((link) => (
                  <li key={link.id}>
                    <Link
                      href={link.url}
                      className="text-sm text-muted-foreground hover:text-primary transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Contact Column */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.15em] text-primary">
              Sanctuary &amp; Support
            </h3>
            <ul className="mt-4 space-y-3">
              <li className="flex items-start gap-2.5">
                <Mail className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span className="text-sm text-muted-foreground">care@siddhikastore.com</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span className="text-sm text-muted-foreground">+91 98765 43210</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span className="text-sm text-muted-foreground">
                  Mylapore, Chennai, Tamil Nadu, India
                </span>
              </li>
              <li className="pt-2">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-card border border-[#B8925A]/40 px-3 py-1 text-xs font-medium text-foreground">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                  100% Authentic &amp; SSL Secured
                </div>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} Siddhika Store. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link href="/pages/privacy-policy" className="hover:text-primary">
              Privacy Policy
            </Link>
            <Link href="/pages/terms" className="hover:text-primary">
              Terms &amp; Conditions
            </Link>
            <Link href="/track-order" className="hover:text-primary">
              Track Order
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
