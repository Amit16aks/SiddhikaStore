"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  getFooterSections,
  createFooterSection,
  deleteFooterSection,
  createFooterLink,
  deleteFooterLink,
} from "@/app/actions/footer";
import { toast } from "sonner";

export default function AdminFooterPage() {
  const [sections, setSections] = useState<any[]>([]);
  const [sectionTitle, setSectionTitle] = useState("");
  const [linkForms, setLinkForms] = useState<Record<string, { label: string; url: string }>>({});

  const load = async () => setSections(await getFooterSections());
  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl font-bold">Footer Navigation</h2>
        <p className="text-sm text-muted-foreground">
          Manage footer link columns shown across the storefront.
        </p>
      </div>

      <form
        className="flex gap-2 max-w-md"
        onSubmit={async (e) => {
          e.preventDefault();
          try {
            await createFooterSection(sectionTitle);
            setSectionTitle("");
            toast.success("Footer column added");
            load();
          } catch {
            toast.error("DB connection required");
          }
        }}
      >
        <Input
          placeholder="New Footer Column Title"
          value={sectionTitle}
          onChange={(e) => setSectionTitle(e.target.value)}
          required
        />
        <Button type="submit" className="gap-1.5 shrink-0">
          <Plus className="h-4 w-4" /> Add Column
        </Button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {sections.map((sec) => (
          <Card key={sec.id}>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">{sec.title}</CardTitle>
              <Button
                variant="ghost"
                size="icon"
                onClick={async () => {
                  try {
                    await deleteFooterSection(sec.id);
                    load();
                  } catch {
                    toast.error("DB connection required");
                  }
                }}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="divide-y">
                {sec.links.map((l: any) => (
                  <div key={l.id} className="py-2 flex items-center justify-between text-sm">
                    <div>
                      <p className="font-medium">{l.label}</p>
                      <p className="text-xs font-mono text-muted-foreground">{l.url}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={async () => {
                        try {
                          await deleteFooterLink(l.id);
                          load();
                        } catch {
                          toast.error("DB connection required");
                        }
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                    </Button>
                  </div>
                ))}
              </div>

              <form
                className="grid grid-cols-5 gap-2"
                onSubmit={async (e) => {
                  e.preventDefault();
                  const f = linkForms[sec.id];
                  if (!f?.label || !f?.url) return;
                  try {
                    await createFooterLink(sec.id, f.label, f.url);
                    setLinkForms((p) => ({ ...p, [sec.id]: { label: "", url: "" } }));
                    load();
                  } catch {
                    toast.error("DB connection required");
                  }
                }}
              >
                <Input
                  className="col-span-2 h-8 text-xs"
                  placeholder="Label"
                  value={linkForms[sec.id]?.label || ""}
                  onChange={(e) =>
                    setLinkForms((p) => ({
                      ...p,
                      [sec.id]: { label: e.target.value, url: p[sec.id]?.url || "" },
                    }))
                  }
                />
                <Input
                  className="col-span-2 h-8 text-xs"
                  placeholder="/pages/..."
                  value={linkForms[sec.id]?.url || ""}
                  onChange={(e) =>
                    setLinkForms((p) => ({
                      ...p,
                      [sec.id]: { label: p[sec.id]?.label || "", url: e.target.value },
                    }))
                  }
                />
                <Button type="submit" size="sm">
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
