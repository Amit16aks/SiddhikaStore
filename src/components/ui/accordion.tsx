"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export function Accordion({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <div className={cn("divide-y divide-border", className)}>{children}</div>;
}

export function AccordionItem({
  title,
  defaultOpen = false,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(defaultOpen);
  return (
    <div className="py-3">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between text-left text-sm font-semibold hover:text-primary cursor-pointer"
      >
        {title}
        <ChevronDown
          className={cn("h-4 w-4 transition-transform", open ? "rotate-180" : "")}
        />
      </button>
      {open && <div className="pt-3">{children}</div>}
    </div>
  );
}
