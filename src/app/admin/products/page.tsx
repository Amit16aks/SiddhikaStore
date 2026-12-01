"use client";

import { useState, useEffect } from "react";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "@/app/actions/product";
import { getCategories } from "@/app/actions/category";
import { formatCurrency } from "@/lib/utils";
import { toast } from "sonner";
import Image from "next/image";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    description: "",
    details: "",
    benefitsText: "",
    price: "",
    comparePrice: "",
    badge: "",
    tagsText: "",
    categoryId: "",
    subCategoryId: "",
    imagesText: "/images/prod-karungali.jpg",
    stock: "25",
    isFeatured: false,
    isBestSeller: false,
    isPublished: true,
    trackInventory: true,
    isCustomizable: false,
    optionName: "",
    optionValues: "",
  });

  const load = async () => {
    const [prods, cats] = await Promise.all([
      getProducts({ includeHidden: true }),
      getCategories(),
    ]);
    setProducts(prods);
    setCategories(cats);
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: "",
      description: "",
      details: "",
      benefitsText: "",
      price: "",
      comparePrice: "",
      badge: "",
      tagsText: "Authentic, Handcrafted",
      categoryId: categories[0]?.id || "",
      subCategoryId: "",
      imagesText: "/images/prod-karungali.jpg",
      stock: "25",
      isFeatured: false,
      isBestSeller: false,
      isPublished: true,
      trackInventory: true,
      isCustomizable: false,
      optionName: "",
      optionValues: "",
    });
    setIsOpen(true);
  };

  const openEdit = (p: any) => {
    setEditing(p);
    setForm({
      name: p.name,
      description: p.description || "",
      details: p.details || "",
      benefitsText: (p.benefits || []).join("\n"),
      price: String(p.price),
      comparePrice: p.comparePrice ? String(p.comparePrice) : "",
      badge: p.badge || "",
      tagsText: (p.tags || []).join(", "),
      categoryId: p.categoryId || categories[0]?.id || "",
      subCategoryId: p.subCategoryId || "",
      imagesText: (p.images || []).join("\n"),
      stock: String(p.variants?.[0]?.stock ?? 20),
      isFeatured: Boolean(p.isFeatured),
      isBestSeller: Boolean(p.isBestSeller),
      isPublished: p.isPublished !== false,
      trackInventory: Boolean(p.trackInventory),
      isCustomizable: Boolean(p.isCustomizable),
      optionName: p.options?.[0]?.name || "",
      optionValues: (p.options?.[0]?.values || []).join(", "),
    });
    setIsOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const images = form.imagesText
        .split(/\n|,/)
        .map((s) => s.trim())
        .filter(Boolean);
      const benefits = form.benefitsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      const tags = form.tagsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const priceNum = Number(form.price);
      const stockNum = Number(form.stock || 20);

      let options: any[] | undefined;
      let variants: any[] | undefined;

      if (form.optionName.trim() && form.optionValues.trim()) {
        const vals = form.optionValues
          .split(",")
          .map((v) => v.trim())
          .filter(Boolean);
        if (vals.length > 0) {
          options = [{ name: form.optionName.trim(), values: vals }];
          variants = vals.map((val, idx) => ({
            combinations: { [form.optionName.trim()]: val },
            price: priceNum,
            stock: stockNum,
            sku: `SID-${Date.now().toString(36).toUpperCase()}-${idx + 1}`,
          }));
        }
      }

      const payload = {
        name: form.name,
        description: form.description,
        details: form.details,
        benefits,
        price: priceNum,
        comparePrice: form.comparePrice ? Number(form.comparePrice) : null,
        badge: form.badge || undefined,
        tags,
        categoryId: form.categoryId,
        subCategoryId: form.subCategoryId || null,
        images,
        stock: stockNum,
        isFeatured: form.isFeatured,
        isBestSeller: form.isBestSeller,
        isPublished: form.isPublished,
        trackInventory: form.trackInventory,
        isCustomizable: form.isCustomizable,
        options,
        variants,
      };

      if (editing) {
        await updateProduct(editing.id, payload);
        toast.success("Product updated!");
      } else {
        await createProduct(payload);
        toast.success("Product created!");
      }
      setIsOpen(false);
      await load();
    } catch (err) {
      console.error(err);
      toast.error("Failed to save product. Ensure PostgreSQL DATABASE_URL is connected.");
    } finally {
      setSaving(false);
    }
  };

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.category?.name || "").toLowerCase().includes(search.toLowerCase())
  );

  const selectedCatObj = categories.find((c) => c.id === form.categoryId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl font-bold">Products Catalog</h2>
          <p className="text-sm text-muted-foreground">
            Manage Siddha remedies, malas, brassware, variants &amp; inventory.
          </p>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="h-4 w-4" /> Add Product
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      <div className="rounded-2xl border bg-card overflow-hidden">
        <Table>
          <TableHeader className="bg-secondary/50">
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((p) => {
              const totalStock =
                p.variants?.reduce((s: number, v: any) => s + (v.stock || 0), 0) || 0;
              return (
                <TableRow key={p.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Image
                        src={p.images?.[0] || "/images/prod-karungali.jpg"}
                        alt={p.name}
                        width={44}
                        height={44}
                        className="h-11 w-11 rounded-lg object-cover border shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-semibold text-sm line-clamp-1">{p.name}</p>
                        {p.badge && (
                          <Badge variant="gold" className="text-[10px] mt-0.5">
                            {p.badge}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {p.category?.name}
                  </TableCell>
                  <TableCell className="font-semibold">{formatCurrency(p.price)}</TableCell>
                  <TableCell className="text-sm">{totalStock}</TableCell>
                  <TableCell>
                    <Badge variant={p.isPublished ? "success" : "secondary"}>
                      {p.isPublished ? "Published" : "Draft"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(p)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={async () => {
                          try {
                            await deleteProduct(p.id);
                            toast.success("Product deleted");
                            load();
                          } catch {
                            toast.error("Failed to delete (DB connection required)");
                          }
                        }}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* Add / Edit Dialog */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Product" : "Add New Product"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Product Title</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Category</Label>
                <Select
                  value={form.categoryId}
                  onChange={(e) =>
                    setForm({ ...form, categoryId: e.target.value, subCategoryId: "" })
                  }
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Subcategory (Optional)</Label>
                <Select
                  value={form.subCategoryId}
                  onChange={(e) => setForm({ ...form, subCategoryId: e.target.value })}
                >
                  <option value="">None</option>
                  {(selectedCatObj?.subcategories || []).map((s: any) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label>Selling Price (₹)</Label>
                <Input
                  type="number"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>MRP / Compare Price</Label>
                <Input
                  type="number"
                  value={form.comparePrice}
                  onChange={(e) => setForm({ ...form, comparePrice: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Stock Qty</Label>
                <Input
                  type="number"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Badge (e.g. Lab Certified)</Label>
                <Input
                  value={form.badge}
                  onChange={(e) => setForm({ ...form, badge: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Tags (comma separated)</Label>
                <Input
                  value={form.tagsText}
                  onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Variant Option Name (e.g. Bead Size)</Label>
                <Input
                  value={form.optionName}
                  onChange={(e) => setForm({ ...form, optionName: e.target.value })}
                  placeholder="Optional"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Values (comma separated)</Label>
                <Input
                  value={form.optionValues}
                  onChange={(e) => setForm({ ...form, optionValues: e.target.value })}
                  placeholder="6mm, 8mm, 10mm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Description</Label>
              <Textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label>Ingredients, Usage &amp; Care Details</Label>
              <Textarea
                value={form.details}
                onChange={(e) => setForm({ ...form, details: e.target.value })}
              />
            </div>

            <div className="space-y-1.5">
              <Label>Key Bullet Benefits (one per line)</Label>
              <Textarea
                value={form.benefitsText}
                onChange={(e) => setForm({ ...form, benefitsText: e.target.value })}
              />
            </div>

            <div className="space-y-1.5">
              <Label>Image URLs (one per line)</Label>
              <Textarea
                value={form.imagesText}
                onChange={(e) => setForm({ ...form, imagesText: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
              <label className="flex items-center gap-2 text-xs font-medium">
                <Switch
                  checked={form.isPublished}
                  onCheckedChange={(v) => setForm({ ...form, isPublished: v })}
                />{" "}
                Published
              </label>
              <label className="flex items-center gap-2 text-xs font-medium">
                <Switch
                  checked={form.isFeatured}
                  onCheckedChange={(v) => setForm({ ...form, isFeatured: v })}
                />{" "}
                Featured
              </label>
              <label className="flex items-center gap-2 text-xs font-medium">
                <Switch
                  checked={form.isBestSeller}
                  onCheckedChange={(v) => setForm({ ...form, isBestSeller: v })}
                />{" "}
                Best Seller
              </label>
              <label className="flex items-center gap-2 text-xs font-medium">
                <Switch
                  checked={form.trackInventory}
                  onCheckedChange={(v) => setForm({ ...form, trackInventory: v })}
                />{" "}
                Track Stock
              </label>
            </div>

            <Button type="submit" disabled={saving} className="w-full">
              {saving ? "Saving..." : editing ? "Update Product" : "Create Product"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
