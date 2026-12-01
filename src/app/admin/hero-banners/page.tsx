"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import {
  getHeroBanners,
  createHeroBanner,
  updateHeroBanner,
  deleteHeroBanner,
} from "@/app/actions/heroBanner";
import { toast } from "sonner";
import Image from "next/image";

export default function AdminHeroBannersPage() {
  const [banners, setBanners] = useState<any[]>([]);
  const [form, setForm] = useState({
    badgeText: "NEW SACRED ARRIVAL",
    title: "",
    subtitle: "",
    ctaText: "Explore Collection",
    image: "/images/hero-1.jpg",
    link: "/products",
  });

  const load = async () => setBanners(await getHeroBanners());
  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createHeroBanner(form);
      toast.success("Hero banner added");
      setForm({ ...form, title: "", subtitle: "" });
      load();
    } catch {
      toast.error("DB connection required");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl font-bold">Hero Banners</h2>
        <p className="text-sm text-muted-foreground">
          Control homepage hero slides, headlines, and promotional links.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Add Hero Slide</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Badge Text</Label>
              <Input
                value={form.badgeText}
                onChange={(e) => setForm({ ...form, badgeText: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Headline</Label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Sacred Rituals, Timeless Purity"
                required
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Subtitle</Label>
              <Input
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Image URL</Label>
              <Input
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Target Link &amp; CTA</Label>
              <div className="flex gap-2">
                <Input
                  value={form.link}
                  onChange={(e) => setForm({ ...form, link: e.target.value })}
                  placeholder="/products"
                />
                <Button type="submit" className="gap-1.5 shrink-0">
                  <Plus className="h-4 w-4" /> Add Slide
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {banners.map((b) => (
          <Card key={b.id} className="overflow-hidden">
            <div className="relative aspect-video bg-muted">
              <Image src={b.image} alt={b.title || "Banner"} fill className="object-cover" />
            </div>
            <CardContent className="p-4 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="font-bold text-sm truncate">{b.title}</p>
                <p className="text-xs text-muted-foreground truncate">{b.subtitle}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Switch
                  checked={b.active}
                  onCheckedChange={async (v) => {
                    try {
                      await updateHeroBanner(b.id, { active: v });
                      load();
                    } catch {
                      toast.error("DB connection required");
                    }
                  }}
                />
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={async () => {
                    try {
                      await deleteHeroBanner(b.id);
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
