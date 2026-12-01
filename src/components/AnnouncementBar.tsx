"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

export default function AnnouncementBar({
  announcements,
}: {
  announcements: { id: string; message: string }[];
}) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (!announcements || announcements.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % announcements.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [announcements]);

  if (!announcements || announcements.length === 0) return null;

  return (
    <div className="bg-primary text-primary-foreground py-2 px-4 text-center text-xs sm:text-sm font-medium relative overflow-hidden h-9 border-b border-[#B8925A]/30">
      {announcements.map((ann, idx) => (
        <div
          key={ann.id}
          className={cn(
            "absolute inset-0 flex items-center justify-center transition-all duration-500 ease-in-out px-4 truncate",
            idx === currentIndex
              ? "opacity-100 translate-y-0"
              : idx < currentIndex
              ? "opacity-0 -translate-y-full pointer-events-none"
              : "opacity-0 translate-y-full pointer-events-none"
          )}
        >
          {ann.message}
        </div>
      ))}
    </div>
  );
}
