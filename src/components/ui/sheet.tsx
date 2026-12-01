"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface SheetCtx {
  open: boolean;
  setOpen: (v: boolean) => void;
}
const SheetContext = React.createContext<SheetCtx>({ open: false, setOpen: () => {} });

export function Sheet({
  open: controlledOpen,
  onOpenChange,
  children,
}: {
  open?: boolean;
  onOpenChange?: (v: boolean) => void;
  children: React.ReactNode;
}) {
  const [internal, setInternal] = React.useState(false);
  const open = controlledOpen !== undefined ? controlledOpen : internal;
  const setOpen = (v: boolean) => {
    setInternal(v);
    onOpenChange?.(v);
  };
  return (
    <SheetContext.Provider value={{ open, setOpen }}>{children}</SheetContext.Provider>
  );
}

export function SheetTrigger({
  children,
  asChild,
}: {
  children: React.ReactNode;
  asChild?: boolean;
}) {
  const { setOpen } = React.useContext(SheetContext);
  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children as React.ReactElement<any>, {
      onClick: (e: React.MouseEvent) => {
        (children as any).props?.onClick?.(e);
        setOpen(true);
      },
    });
  }
  return (
    <span onClick={() => setOpen(true)} className="inline-flex cursor-pointer">
      {children}
    </span>
  );
}

export function SheetClose({
  children,
  asChild,
}: {
  children: React.ReactNode;
  asChild?: boolean;
}) {
  const { setOpen } = React.useContext(SheetContext);
  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children as React.ReactElement<any>, {
      onClick: (e: React.MouseEvent) => {
        (children as any).props?.onClick?.(e);
        setOpen(false);
      },
    });
  }
  return (
    <span onClick={() => setOpen(false)} className="inline-flex cursor-pointer">
      {children}
    </span>
  );
}

export function SheetContent({
  side = "right",
  className,
  children,
}: {
  side?: "left" | "right" | "bottom";
  className?: string;
  children: React.ReactNode;
}) {
  const { open, setOpen } = React.useContext(SheetContext);
  if (!open) return null;

  const sideClass =
    side === "left"
      ? "left-0 inset-y-0 w-[85vw] max-w-sm border-r"
      : side === "bottom"
      ? "bottom-0 inset-x-0 max-h-[85vh] rounded-t-3xl border-t"
      : "right-0 inset-y-0 w-[90vw] max-w-md border-l";

  return (
    <div className="fixed inset-0 z-50">
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-xs"
        onClick={() => setOpen(false)}
      />
      <div
        className={cn(
          "fixed z-10 bg-background shadow-2xl flex flex-col p-6 animate-in duration-200",
          sideClass,
          className
        )}
      >
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="absolute right-4 top-4 rounded-full p-1.5 text-muted-foreground hover:bg-muted cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
        {children}
      </div>
    </div>
  );
}

export function SheetHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex flex-col space-y-1.5 pb-4 border-b", className)} {...props} />;
}

export function SheetTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h2 className={cn("text-lg font-bold", className)} {...props} />;
}
