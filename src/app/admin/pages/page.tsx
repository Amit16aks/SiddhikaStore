"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getPages, upsertPage, deletePage } from "@/app/actions/pages";
import { toast } from "sonner";
import Link from "next/link";

export default function AdminPagesPage() {
  const [pages, setPages] = useState<any[]>([]);
  const [slug, setSlug] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const load = async () => setPages(await getPages());
  useEffect(() => {
    load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await upsertPage({ slug, title, content });
      toast.success("Page saved!");
      setSlug("");
      setTitle("");
      setContent("");
      load();
    } catch {
      toast.error("DB connection required");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl font-bold">CMS Pages</h2>
        <p className="text-sm text-muted-foreground">
          Edit About Us, Siddha Heritage, Shipping Policy, and custom storefront pages.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Create or Edit Page</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Page Title</Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="About Siddhika Store"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>URL Slug</Label>
                <Input
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="about-us"
                  required
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Page Content</Label>
              <Textarea
                rows={5}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
              />
            </div>
            <Button type="submit" className="gap-1.5">
              <Plus className="h-4 w-4" /> Save CMS Page
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {pages.map((p) => (
          <Card key={p.id}>
            <CardContent className="p-5 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="font-bold text-base truncate">{p.title}</p>
                <p className="text-xs font-mono text-muted-foreground">/pages/{p.slug}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setTitle(p.title);
                    setSlug(p.slug);
                    setContent(p.content);
                  }}
                >
                  Edit
                </Button>
                <Link href={`/pages/${p.slug}`} target="_blank">
                  <Button variant="ghost" size="icon">
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={async () => {
                    try {
                      await deletePage(p.id);
                      load();
                    } catch {
                      toast.error("DB connection required");
                    }
                  }}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
