"use client";

import { motion } from "framer-motion";
import Image from "next/image";

export default function BrandLoader({ fullScreen = false }: { fullScreen?: boolean }) {
  const containerClass = fullScreen
    ? "fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background/90 backdrop-blur-sm"
    : "w-full min-h-[55vh] flex flex-col items-center justify-center bg-muted/20";

  return (
    <div className={containerClass}>
      <div className="relative w-28 h-28 flex items-center justify-center">
        <motion.div
          animate={{ scale: [1, 1.35, 1], opacity: [0.25, 0.55, 0.25] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 rounded-full bg-[#B8925A]/30 blur-xl"
        />
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 rounded-full border border-dashed border-[#B8925A]/60"
        />
        <div className="relative z-10 w-20 h-20 rounded-full overflow-hidden border-2 border-[#B8925A]/50 bg-[#F7F1E7] shadow-lg">
          <Image
            src="/logo.jpeg"
            alt="Siddhika Store"
            fill
            className="object-cover"
            priority
          />
        </div>
      </div>

      <motion.div
        animate={{ opacity: [0.55, 1, 0.55] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        className="mt-6 text-center"
      >
        <p className="font-serif text-lg font-bold tracking-[0.22em] uppercase text-primary">
          Siddhika Store
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          Preparing your sacred sanctuary...
        </p>
      </motion.div>
    </div>
  );
}
