"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  getCategories,
  createCategory,
  deleteCategory,
  createSubCategory,
  deleteSubCategory,
} from "@/app/actions/category";
import { toast } from "sonner";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [image, setImage] = useState("/images/cat-siddha.jpg");
  const [subName, setSubName] = useState<Record<string, string>>({});

  const load = async () => setCategories(await getCategories());
  useEffect(() => {
    load();
  }, []);

  const handleAddCat = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await createCategory(
      name,
      slug || name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      image
    );
    if (res.success) {
      toast.success("Category created");
      setName("");
      setSlug("");
      load();
    } else {
      toast.error(res.error);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl font-bold">Categories &amp; Subcategories</h2>
        <p className="text-sm text-muted-foreground">
          Organize Siddhika Store collections and mega-menu navigation.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Add New Category</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddCat} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
            <div className="space-y-1.5">
              <Label>Name</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Sacred Incense"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Slug</Label>
              <Input
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="sacred-incense"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Image URL</Label>
              <Input value={image} onChange={(e) => setImage(e.target.value)} />
            </div>
            <Button type="submit" className="gap-1.5">
              <Plus className="h-4 w-4" /> Create Category
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {categories.map((cat) => (
          <Card key={cat.id}>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div>
                <CardTitle className="text-lg">{cat.name}</CardTitle>
                <p className="text-xs font-mono text-muted-foreground">/{cat.slug}</p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={async () => {
                  const res = await deleteCategory(cat.id);
                  if (res.success) {
                    toast.success("Category removed");
                    load();
                  } else {
                    toast.error(res.error);
                  }
                }}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {(cat.subcategories || []).map((sub: any) => (
                  <Badge key={sub.id} variant="secondary" className="gap-1.5 py-1">
                    {sub.name}
                    <button
                      type="button"
                      className="text-muted-foreground hover:text-destructive cursor-pointer"
                      onClick={async () => {
                        await deleteSubCategory(sub.id);
                        toast.success("Subcategory deleted");
                        load();
                      }}
                    >
                      ×
                    </button>
                  </Badge>
                ))}
              </div>
              <form
                className="flex gap-2"
                onSubmit={async (e) => {
                  e.preventDefault();
                  const val = subName[cat.id];
                  if (!val?.trim()) return;
                  const res = await createSubCategory(
                    cat.id,
                    val.trim(),
                    val.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-")
                  );
                  if (res.success) {
                    setSubName((prev) => ({ ...prev, [cat.id]: "" }));
                    toast.success("Subcategory added");
                    load();
                  } else {
                    toast.error(res.error);
                  }
                }}
              >
                <Input
                  placeholder="Add subcategory..."
                  value={subName[cat.id] || ""}
                  onChange={(e) =>
                    setSubName((prev) => ({ ...prev, [cat.id]: e.target.value }))
                  }
                  className="h-8 text-xs"
                />
                <Button type="submit" size="sm" variant="outline">
                  Add
                </Button>
              </form>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
