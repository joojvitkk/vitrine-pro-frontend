"use client";

import { motion } from "framer-motion";
import { usePathname } from "next/navigation";

export function FloatingCta() {
  const pathname = usePathname();

  // Não exibir na dashboard, só no site público
  if (pathname.startsWith("/dashboard")) return null;

  return (
    <motion.a
      href="#contato"
      className="fixed bottom-4 right-4 z-40 rounded-full bg-[#7f1d32] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#7f1d32]/40 hover:bg-[#a52642] md:bottom-6 md:right-6"
      initial={{ opacity: 0, scale: 0.8, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      whileTap={{ scale: 0.95 }}
    >
      <motion.span
        animate={{ scale: [1, 1.06, 1] }}
        transition={{
          duration: 1.6,
          repeat: Infinity,
          repeatDelay: 2,
          ease: "easeInOut",
        }}
        className="inline-block"
      >
        Solicitar orçamento
      </motion.span>
    </motion.a>
  );
}
