"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import {
  getAnnouncements,
  createAnnouncement,
  toggleAnnouncement,
  deleteAnnouncement,
} from "@/app/actions/announcement";
import { toast } from "sonner";

export default function AdminAnnouncementsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [message, setMessage] = useState("");

  const load = async () => setItems(await getAnnouncements());
  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    try {
      await createAnnouncement(message.trim());
      setMessage("");
      toast.success("Announcement added");
      load();
    } catch {
      toast.error("DB connection required");
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="font-serif text-3xl font-bold">Top Announcement Bar</h2>
        <p className="text-sm text-muted-foreground">
          Manage rotating offers and alerts shown at the top of the storefront.
        </p>
      </div>

      <form onSubmit={handleAdd} className="flex gap-2">
        <Input
          placeholder="e.g. ✨ Maha Shivaratri Offer: 15% OFF with code SIDDHA15"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
        />
        <Button type="submit" className="gap-1.5 shrink-0">
          <Plus className="h-4 w-4" /> Add
        </Button>
      </form>

      <div className="space-y-3">
        {items.map((item) => (
          <Card key={item.id}>
            <CardContent className="p-4 flex items-center justify-between gap-4">
              <p className="text-sm font-medium">{item.message}</p>
              <div className="flex items-center gap-3 shrink-0">
                <Switch
                  checked={item.isActive}
                  onCheckedChange={async (v) => {
                    try {
                      await toggleAnnouncement(item.id, v);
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
                      await deleteAnnouncement(item.id);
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
