"use client";

import { motion } from "framer-motion";
import { IG_URL, WA_GROUP_URL, MAPS_URL } from "@/lib/menu-data";
import Link from "next/link";

export default function ThankyouPage() {
  return (
    <div className="min-h-screen bg-[#0A2E5C] flex flex-col items-center justify-center px-6 text-center">
      {/* Checkmark */}
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 20, delay: 0.1 }}
        className="w-24 h-24 bg-[#25D366] rounded-full flex items-center justify-center mb-6"
      >
        <svg viewBox="0 0 24 24" className="w-12 h-12 fill-none stroke-white stroke-[2.5]">
          <motion.path
            d="M5 13l4 4L19 7"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            strokeLinecap="round" strokeLinejoin="round"
          />
        </svg>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <p className="text-[#C7B18A] text-[10px] tracking-[0.3em] uppercase mb-2">Pesanan Diterima</p>
        <h1 className="text-white text-3xl font-semibold mb-2" style={{ fontFamily: "var(--font-serif)" }}>
          Meow-kasih banyak!
        </h1>
        <p className="text-white/60 text-sm leading-relaxed mb-8">
          Pesananmu sudah kami terima dan sedang diproses.
          Jangan lupa simpan 5 struk untuk dapat reward!
        </p>
      </motion.div>

      {/* Estimasi */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="w-full bg-white/10 rounded-2xl p-4 mb-6 text-left"
      >
        <p className="text-[#C7B18A] text-[10px] tracking-wider uppercase mb-3">Estimasi Pengiriman</p>
        {[
          { area: "Asyir", est: "30–45 menit" },
          { area: "Mahkamah – Sabi", est: "45–60 menit" },
          { area: "Gamaliya – Buuts", est: "60–75 menit" },
          { area: "Darb Ahmar – Aslan", est: "60–90 menit" },
        ].map((item) => (
          <div key={item.area} className="flex justify-between py-1.5 border-b border-white/10 last:border-0">
            <span className="text-white/70 text-sm">{item.area}</span>
            <span className="text-white text-sm font-medium">{item.est}</span>
          </div>
        ))}
      </motion.div>

      {/* Social links */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.65 }}
        className="flex gap-3 w-full mb-4"
      >
        <a href={WA_GROUP_URL} target="_blank" rel="noopener noreferrer"
          className="flex-1 bg-[#25D366] text-white text-sm font-semibold py-3 rounded-xl text-center">
          WA Group
        </a>
        <a href={IG_URL} target="_blank" rel="noopener noreferrer"
          className="flex-1 bg-white/10 text-white text-sm font-semibold py-3 rounded-xl text-center border border-white/20">
          Instagram
        </a>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
      >
        <Link href="/" className="text-[#C7B18A] text-sm underline underline-offset-2">
          Pesan lagi →
        </Link>
      </motion.div>
    </div>
  );
}
