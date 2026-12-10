"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Cloud, Cpu, Database, Server, Shield, Terminal } from "lucide-react";

export default function TechBackground({ variant = "hero" }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Subtle Tech Grid */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "radial-gradient(#0B2466 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* Low-opacity Floating IT PNGs / SVGs */}
      <motion.div
        animate={{ y: [0, -14, 0], rotate: [0, 6, 0] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -right-10 top-8 opacity-[0.07] sm:right-8"
      >
        <Image src="/globe.svg" alt="" width={180} height={180} className="h-36 w-36 sm:h-44 sm:w-44" />
      </motion.div>

      <motion.div
        animate={{ y: [0, 14, 0], rotate: [0, -5, 0] }}
        transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -left-6 bottom-12 opacity-[0.06] sm:left-10"
      >
        <Image src="/window.svg" alt="" width={160} height={160} className="h-28 w-28 sm:h-36 sm:w-36" />
      </motion.div>

      {variant === "hero" && (
        <>
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
            className="absolute left-8 top-12 hidden text-dark-primary opacity-[0.07] md:block"
          >
            <Cpu size={84} strokeWidth={1.3} />
          </motion.div>
          <motion.div
            animate={{ y: [0, 12, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            className="absolute bottom-24 right-12 hidden text-brand-red opacity-[0.06] md:block"
          >
            <Terminal size={88} strokeWidth={1.3} />
          </motion.div>
          <div className="absolute left-1/4 top-1/3 hidden text-dark-primary opacity-[0.05] lg:block">
            <Cloud size={72} strokeWidth={1.2} />
          </div>
          <div className="absolute right-1/4 top-1/4 hidden text-dark-primary opacity-[0.05] lg:block">
            <Database size={64} strokeWidth={1.2} />
          </div>
        </>
      )}

      {variant === "subtle" && (
        <>
          <div className="absolute right-12 top-10 hidden text-dark-primary opacity-[0.05] md:block">
            <Server size={76} strokeWidth={1.2} />
          </div>
          <div className="absolute bottom-10 left-12 hidden text-brand-red opacity-[0.05] md:block">
            <Shield size={72} strokeWidth={1.2} />
          </div>
        </>
      )}
    </div>
  );
}
