"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getSocialPosts, createSocialPost, deleteSocialPost } from "@/app/actions/social";
import { toast } from "sonner";
import Image from "next/image";

export default function AdminSocialPage() {
  const [posts, setPosts] = useState<any[]>([]);
  const [url, setUrl] = useState("/images/cat-pooja.jpg");
  const [caption, setCaption] = useState("");
  const [link, setLink] = useState("/products");

  const load = async () => setPosts(await getSocialPosts());
  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createSocialPost({ url, caption, link });
      setCaption("");
      toast.success("Social gallery post added");
      load();
    } catch {
      toast.error("DB connection required");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl font-bold">Community &amp; Social Gallery</h2>
        <p className="text-sm text-muted-foreground">
          Showcase customer sanctuary setups and Instagram/ritual highlights.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Add Gallery Tile</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <div className="space-y-1.5">
              <Label>Image URL</Label>
              <Input value={url} onChange={(e) => setUrl(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label>Caption</Label>
              <Input
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Morning Aarati setup..."
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Shop Link</Label>
              <div className="flex gap-2">
                <Input value={link} onChange={(e) => setLink(e.target.value)} />
                <Button type="submit" className="gap-1 shrink-0">
                  <Plus className="h-4 w-4" /> Add
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {posts.map((p) => (
          <Card key={p.id} className="overflow-hidden">
            <div className="relative aspect-[3/4] bg-muted">
              <Image src={p.url} alt={p.caption || "Social"} fill className="object-cover" />
            </div>
            <CardContent className="p-3 flex items-center justify-between gap-2">
              <p className="text-xs line-clamp-2">{p.caption}</p>
              <Button
                variant="ghost"
                size="icon"
                onClick={async () => {
                  try {
                    await deleteSocialPost(p.id);
                    load();
                  } catch {
                    toast.error("DB connection required");
                  }
                }}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
