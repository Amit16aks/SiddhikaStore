import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AnnouncementBar from "@/components/AnnouncementBar";
import { getActiveAnnouncements } from "@/app/actions/announcement";

export const dynamic = "force-dynamic";

export default async function ShopLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const announcements = await getActiveAnnouncements();

  return (
    <>
      <AnnouncementBar announcements={announcements} />
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
