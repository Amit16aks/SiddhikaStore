"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  BarChart3,
  LogOut,
  Tags,
  FolderTree,
  Globe,
  ImageIcon,
  FileText,
  Link as LinkIcon,
  Megaphone,
  MessageSquareQuote,
  Menu,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
  SheetClose,
} from "@/components/ui/sheet";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";

const ADMIN_LINKS = [
  { name: "Overview", href: "/admin", icon: LayoutDashboard },
  { name: "Orders", href: "/admin/orders", icon: ShoppingCart },
  { name: "Products", href: "/admin/products", icon: Package },
  { name: "Categories", href: "/admin/categories", icon: FolderTree },
  { name: "Promo Codes", href: "/admin/promos", icon: Tags },
  { name: "Hero Banners", href: "/admin/hero-banners", icon: ImageIcon },
  { name: "Announcements", href: "/admin/announcements", icon: Megaphone },
  { name: "Reviews", href: "/admin/reviews", icon: MessageSquareQuote },
  { name: "Social Gallery", href: "/admin/social", icon: Globe },
  { name: "CMS Pages", href: "/admin/pages", icon: FileText },
  { name: "Footer Links", href: "/admin/footer", icon: LinkIcon },
  { name: "Customers", href: "/admin/customers", icon: Users },
  { name: "Analytics", href: "/admin/analytics", icon: BarChart3 },
];

function AdminNavItems({
  pathname,
  isMobile = false,
}: {
  pathname: string;
  isMobile?: boolean;
}) {
  return (
    <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
      {ADMIN_LINKS.map((link) => {
        const active = pathname === link.href;
        const inner = (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
              active
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-primary hover:bg-secondary/70"
            )}
          >
            <link.icon className="h-4 w-4 shrink-0" />
            {link.name}
          </Link>
        );
        return isMobile ? (
          <SheetClose key={link.href} asChild>
            {inner}
          </SheetClose>
        ) : (
          inner
        );
      })}
    </nav>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 flex-col fixed inset-y-0 bg-card border-r">
        <div className="p-5 flex items-center gap-2.5">
          <Image
            src="/logo.jpeg"
            alt="Siddhika Store"
            width={34}
            height={34}
            className="rounded-full object-cover border border-[#B8925A]/50"
          />
          <div className="leading-none">
            <span className="font-serif text-base font-bold text-primary block">
              SIDDHIKA
            </span>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#B8925A]">
              Admin CMS
            </span>
          </div>
        </div>
        <Separator />
        <AdminNavItems pathname={pathname} />
        <Separator />
        <div className="p-3">
          <Button
            variant="ghost"
            onClick={() => signOut({ callbackUrl: "/" })}
            className="w-full justify-start gap-3 text-muted-foreground hover:text-destructive"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Panel */}
      <main className="flex-1 lg:ml-64 flex flex-col min-w-0">
        <header className="h-16 border-b bg-card/90 backdrop-blur flex items-center justify-between px-4 md:px-8 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 flex flex-col">
                <SheetTitle className="sr-only">Admin Navigation</SheetTitle>
                <div className="p-5 flex items-center gap-2.5 border-b">
                  <Image
                    src="/logo.jpeg"
                    alt="Siddhika Store"
                    width={32}
                    height={32}
                    className="rounded-full object-cover"
                  />
                  <span className="font-serif font-bold text-primary">Siddhika Admin</span>
                </div>
                <AdminNavItems pathname={pathname} isMobile />
              </SheetContent>
            </Sheet>
            <h1 className="font-serif text-lg font-bold text-foreground">
              Siddhika Store Control Center
            </h1>
          </div>

          <Link href="/">
            <Button variant="outline" size="sm" className="gap-1.5 rounded-full">
              <ExternalLink className="h-3.5 w-3.5" /> View Storefront
            </Button>
          </Link>
        </header>

        <div className="p-4 sm:p-6 md:p-8 flex-1">{children}</div>
      </main>
    </div>
  );
}
