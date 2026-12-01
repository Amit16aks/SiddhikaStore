import { getPageBySlug } from "@/app/actions/pages";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function DynamicCmsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = await getPageBySlug(slug);

  if (!page) {
    return (
      <div className="container mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-serif text-3xl font-bold">Page Not Found</h1>
        <Link href="/">
          <Button>Return Home</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-14 sm:px-6 lg:px-8 max-w-3xl">
      <div className="rounded-3xl border bg-card p-8 sm:p-12 shadow-xs space-y-6">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-primary">
          {page.title}
        </h1>
        <div className="space-y-4 text-sm sm:text-base text-foreground/85 leading-relaxed whitespace-pre-line">
          {page.content}
        </div>
      </div>
    </div>
  );
}
