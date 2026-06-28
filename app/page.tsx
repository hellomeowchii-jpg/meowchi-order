"use client";

import { useState } from "react";
import { motion, AnimatePresence, useScroll, useTransform, type Variants } from "framer-motion";
import { ShoppingBag, ChevronRight, Clock, MapPin } from "lucide-react";
import { MENU, DELIVERY_AREAS, WA_ADMIN, STAMP_GOAL, type MenuCategory } from "@/lib/menu-data";
import { useCart } from "@/stores/cart";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useRef } from "react";

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};
const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

// ── HERO ──
function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 60]);
  const opacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  return (
    <section ref={ref} className="relative bg-[#0A2E5C] overflow-hidden" style={{ minHeight: 300, maxHeight: 380 }}>
      <div className="absolute inset-0 bg-gradient-to-b from-[#071e3d] via-[#0A2E5C] to-[#0A2E5C]" />

      {/* Sparkle dots */}
      {[
        { top: "15%", right: "20%", dur: 2.0 },
        { top: "25%", right: "45%", dur: 2.4 },
        { top: "40%", right: "15%", dur: 2.8 },
        { top: "20%", right: "60%", dur: 3.2 },
        { top: "35%", right: "32%", dur: 2.6 },
        { top: "10%", right: "38%", dur: 3.0 },
      ].map((dot, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 rounded-full bg-[#C7B18A]"
          style={{ top: dot.top, right: dot.right }}
          animate={{ opacity: [0.2, 0.9, 0.2], scale: [0.8, 1.5, 0.8] }}
          transition={{ duration: dot.dur, repeat: Infinity, delay: i * 0.3 }}
        />
      ))}

      {/* Food image area */}
      <motion.div
        className="absolute top-4 right-4 flex items-center justify-center rounded-2xl bg-[#C7B18A]/10 border border-[#C7B18A]/20"
        style={{ width: "52%", top: 16, right: 16, bottom: 32, y }}
      >
        <span className="text-7xl">🥟</span>
      </motion.div>

      {/* Text */}
      <motion.div
        className="relative z-10 px-6 pt-10 pb-12"
        style={{ opacity }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="text-[#C7B18A] text-[10px] tracking-[0.3em] uppercase mb-2">Cairo, Egypt</p>
        <h1 className="text-white text-5xl font-semibold leading-tight mb-1" style={{ fontFamily: "var(--font-serif)" }}>
          Meowchi
        </h1>
        <p className="text-[#C7B18A] text-lg italic mb-6" style={{ fontFamily: "var(--font-serif)" }}>
          delight in every bite
        </p>
        <a
          href={`https://wa.me/${WA_ADMIN}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 bg-[#C7B18A] text-[#0A2E5C] text-sm font-semibold px-5 py-2.5 rounded-full active:scale-95 transition-transform"
        >
          <svg viewBox="0 0 24 24" className="w-4 h-4 fill-[#0A2E5C]" aria-hidden="true">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
            <path d="M12 0C5.373 0 0 5.373 0 12c0 2.136.566 4.14 1.545 5.875L0 24l6.336-1.51A11.954 11.954 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.799 9.799 0 01-5.031-1.383l-.36-.214-3.762.897.953-3.669-.234-.374A9.771 9.771 0 012.182 12C2.182 6.57 6.57 2.182 12 2.182S21.818 6.57 21.818 12 17.43 21.818 12 21.818z" />
          </svg>
          Pesan Sekarang
        </a>
      </motion.div>

      {/* Wave */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 430 32" preserveAspectRatio="none" className="w-full block" style={{ height: 32, fill: "#F8F6F2" }}>
          <path d="M0 32 Q108 0 215 16 Q322 32 430 0 L430 32 Z" />
        </svg>
      </div>
    </section>
  );
}

// ── CATEGORY PILLS ──
function CategoryPills({ active, onSelect }: { active: string; onSelect: (id: string) => void }) {
  return (
    <div className="px-4 pb-1">
      <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
        {MENU.map((cat) => (
          <motion.button
            key={cat.id}
            onClick={() => onSelect(cat.id)}
            whileTap={{ scale: 0.94 }}
            className={cn(
              "flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium border transition-all",
              active === cat.id
                ? "bg-[#0A2E5C] text-white border-[#0A2E5C]"
                : "bg-white text-[#333] border-[#EAEAEA]",
              !cat.available && active !== cat.id && "opacity-50"
            )}
          >
            <span>{cat.emoji}</span>
            <span>{cat.name}</span>
            {!cat.available && <span className="text-[10px] text-[#C7B18A]">•</span>}
          </motion.button>
        ))}
      </div>
    </div>
  );
}

// ── MENU CARD ──
function MenuCard({ item, categoryId, available }: {
  item: MenuCategory["items"][0];
  categoryId: string;
  available: boolean;
}) {
  const { addItem, items, updateQty } = useCart();
  const [selectedVariant, setSelectedVariant] = useState(0);
  const [added, setAdded] = useState(false);

  const variant = item.variants[selectedVariant];
  const cartQty = items.filter(
    (i) => i.id === item.id && i.variant === variant?.label
  ).reduce((s, i) => s + i.qty, 0);

  const handleAdd = () => {
    if (!available || !variant) return;
    addItem({ id: item.id, name: item.name, variant: variant.label, price: variant.price, categoryId });
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <motion.div
      variants={fadeUp}
      className={cn(
        "bg-white rounded-2xl p-4 border border-[#EAEAEA]",
        !available && "opacity-60"
      )}
      whileHover={available ? { y: -2, boxShadow: "0 8px 28px rgba(10,46,92,0.09)" } : {}}
    >
      <p className="font-semibold text-[#0A2E5C] text-[15px] mb-0.5">{item.name}</p>
      <p className="text-[#888] text-xs leading-relaxed mb-3">{item.description}</p>

      {item.variants.length > 1 ? (
        <div className="flex gap-2 flex-wrap mb-3">
          {item.variants.map((v, i) => (
            <button
              key={v.label}
              onClick={() => setSelectedVariant(i)}
              className={cn(
                "text-xs px-3 py-1.5 rounded-lg border transition-all",
                selectedVariant === i
                  ? "bg-[#EDE3D3] border-[#C7B18A] text-[#0A2E5C] font-medium"
                  : "bg-[#F8F6F2] border-[#EAEAEA] text-[#888]"
              )}
            >
              {v.label} · {v.price} LE
            </button>
          ))}
        </div>
      ) : (
        <p className="text-[#0A2E5C] font-semibold text-sm mb-3">{item.variants[0].price} LE</p>
      )}

      {available && (
        cartQty > 0 ? (
          <div className="flex items-center justify-between bg-[#EDE3D3] rounded-xl px-1 py-1">
            <button
              onClick={() => updateQty(item.id, variant.label, -1)}
              className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-[#0A2E5C] font-bold active:scale-90 transition-transform text-lg"
            >
              −
            </button>
            <motion.span key={cartQty} initial={{ scale: 1.3 }} animate={{ scale: 1 }}
              className="font-semibold text-[#0A2E5C] text-sm"
            >
              {cartQty}
            </motion.span>
            <button
              onClick={handleAdd}
              className="w-8 h-8 rounded-lg bg-[#0A2E5C] flex items-center justify-center text-white font-bold active:scale-90 transition-transform text-lg"
            >
              +
            </button>
          </div>
        ) : (
          <motion.button
            onClick={handleAdd}
            whileTap={{ scale: 0.96 }}
            className={cn(
              "w-full py-2.5 rounded-xl text-sm font-semibold transition-all",
              added ? "bg-[#25D366] text-white" : "bg-[#0A2E5C] text-white"
            )}
          >
            {added ? "Ditambahkan ✓" : "Tambah ke Keranjang"}
          </motion.button>
        )
      )}
    </motion.div>
  );
}

// ── MENU SECTION ──
function MenuSection({ activeCategoryId }: { activeCategoryId: string }) {
  const category = MENU.find((c) => c.id === activeCategoryId);
  if (!category) return null;

  return (
    <div className="px-4 pb-4">
      {!category.available && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="border border-[#C7B18A]/30 rounded-2xl p-4 mb-4 text-center"
          style={{ background: "rgba(10,46,92,0.04)" }}
        >
          <p className="text-[#0A2E5C] text-lg font-semibold mb-1" style={{ fontFamily: "var(--font-serif)" }}>
            Segera Hadir
          </p>
          <p className="text-[#888] text-sm">
            Kembali mulai{" "}
            <span className="font-medium text-[#0A2E5C]">{category.availableFrom}</span>
          </p>
        </motion.div>
      )}
      <motion.div key={activeCategoryId} variants={stagger} initial="hidden" animate="show" className="grid gap-3">
        {category.items.map((item) => (
          <MenuCard key={item.id} item={item} categoryId={category.id} available={category.available} />
        ))}
      </motion.div>
    </div>
  );
}

// ── STAMP CARD ──
function StampCard() {
  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-40px" }}
      variants={fadeUp}
      className="mx-4 mb-4 bg-[#0A2E5C] rounded-2xl p-5 text-white overflow-hidden relative"
    >
      <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-[#C7B18A]/10 -translate-y-8 translate-x-8" />
      <p className="text-[#C7B18A] text-[10px] tracking-[0.25em] uppercase mb-1">Program Loyalitas</p>
      <p className="text-xl font-semibold mb-0.5" style={{ fontFamily: "var(--font-serif)" }}>
        Kumpulkan 5 Struk
      </p>
      <p className="text-white/60 text-xs mb-4">Dapatkan 4 pcs Dimsum Mentai Gratis</p>
      <div className="flex gap-2 mb-3">
        {[...Array(STAMP_GOAL)].map((_, i) => (
          <div
            key={i}
            className="flex-1 aspect-square rounded-xl flex items-center justify-center border-2 border-white/20 bg-white/5 text-lg"
          />
        ))}
      </div>
      <Link href="/account" className="text-[#C7B18A] text-xs underline underline-offset-2">
        Masuk untuk lihat struk kamu →
      </Link>
    </motion.div>
  );
}

// ── DELIVERY INFO ──
function DeliveryInfo() {
  return (
    <motion.section
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-40px" }}
      variants={stagger}
      className="px-4 pb-6"
    >
      <motion.p variants={fadeUp} className="text-[10px] tracking-[0.25em] uppercase text-[#C7B18A] mb-1 font-medium">
        Info Pengiriman
      </motion.p>
      <motion.p variants={fadeUp} className="text-2xl font-semibold text-[#0A2E5C] mb-4" style={{ fontFamily: "var(--font-serif)" }}>
        Area & Ongkir
      </motion.p>
      <motion.div variants={fadeUp} className="grid grid-cols-2 gap-2 mb-3">
        {DELIVERY_AREAS.map((area) => (
          <div key={area.label} className="bg-white rounded-xl p-3 border border-[#EAEAEA]">
            <p className="text-[#333] text-sm font-medium mb-0.5">{area.label}</p>
            <p className="text-xl font-semibold text-[#C7B18A]" style={{ fontFamily: "var(--font-serif)" }}>
              {area.fee} LE
            </p>
          </div>
        ))}
      </motion.div>
      <motion.div variants={fadeUp} className="grid grid-cols-2 gap-2">
        {[
          { icon: <Clock size={16} />, label: "Batas Order", val: "Setiap hari s/d jam 12.00" },
          { icon: <MapPin size={16} />, label: "Self Pickup", val: "House of Meowchi" },
        ].map((item) => (
          <div key={item.label} className="bg-[#0A2E5C] rounded-xl p-3 text-white">
            <div className="text-[#C7B18A] mb-1">{item.icon}</div>
            <p className="text-white/50 text-[10px] uppercase tracking-wider mb-0.5">{item.label}</p>
            <p className="text-white text-xs font-medium leading-snug">{item.val}</p>
          </div>
        ))}
      </motion.div>
    </motion.section>
  );
}

// ── CART FAB ──
function CartFAB() {
  const totalItems = useCart((s) => s.totalItems());
  const totalPrice = useCart((s) => s.totalPrice());
  if (totalItems === 0) return null;
  return (
    <motion.div
      initial={{ y: 80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 80, opacity: 0 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      className="fixed bottom-20 z-50"
      style={{ left: "50%", transform: "translateX(-50%)", width: "calc(min(430px, 100vw) - 32px)" }}
    >
      <Link href="/checkout">
        <motion.div
          whileTap={{ scale: 0.97 }}
          className="bg-[#0A2E5C] rounded-2xl px-5 py-3.5 flex items-center justify-between"
          style={{ boxShadow: "0 8px 32px rgba(10,46,92,0.35)" }}
        >
          <div className="flex items-center gap-3">
            <div className="bg-[#C7B18A] rounded-xl w-9 h-9 flex items-center justify-center">
              <ShoppingBag size={18} className="text-[#0A2E5C]" />
            </div>
            <div>
              <p className="text-white/60 text-[10px] uppercase tracking-wider">Keranjang</p>
              <motion.p key={totalItems} initial={{ y: -6, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
                className="text-white font-semibold text-sm"
              >
                {totalItems} item
              </motion.p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <motion.p key={totalPrice} initial={{ y: -6, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
              className="text-[#C7B18A] font-semibold"
            >
              {totalPrice} LE
            </motion.p>
            <ChevronRight size={18} className="text-white/40" />
          </div>
        </motion.div>
      </Link>
    </motion.div>
  );
}

// ── BOTTOM NAV ──
function BottomNav() {
  return (
    <nav className="fixed bottom-0 z-40 bg-white border-t border-[#EAEAEA]"
      style={{ left: "50%", transform: "translateX(-50%)", width: "min(430px, 100vw)" }}
    >
      <div className="flex">
        {[
          { href: "/", label: "Beranda", emoji: "🏠" },
          { href: "/#menu", label: "Menu", emoji: "🍽️" },
          { href: "/account#stamps", label: "Struk Saya", emoji: "🧾" },
          { href: "/account", label: "Akun", emoji: "👤" },
        ].map((item, i) => (
          <Link
            key={item.label}
            href={item.href}
            className={cn(
              "flex-1 flex flex-col items-center gap-0.5 py-2.5 text-[10px] font-medium transition-colors",
              i === 0 ? "text-[#0A2E5C]" : "text-[#BBBBBB]"
            )}
          >
            <span className="text-lg leading-none">{item.emoji}</span>
            <span>{item.label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}

// ── PAGE ──
export default function Home() {
  const [activeCategory, setActiveCategory] = useState("dimsum");
  const totalItems = useCart((s) => s.totalItems());

  return (
    <>
      <main className="pb-36">
        <Hero />
        <div id="menu" className="pt-6 pb-0 px-4">
          <p className="text-[10px] tracking-[0.25em] uppercase text-[#C7B18A] mb-1 font-medium">Pilih Menu</p>
          <p className="text-2xl font-semibold text-[#0A2E5C] mb-4" style={{ fontFamily: "var(--font-serif)" }}>
            Apa yang mau dipesan?
          </p>
        </div>
        <CategoryPills active={activeCategory} onSelect={setActiveCategory} />
        <div className="pt-3">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCategory}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >
              <MenuSection activeCategoryId={activeCategory} />
            </motion.div>
          </AnimatePresence>
        </div>
        <StampCard />
        <DeliveryInfo />
      </main>
      <AnimatePresence>{totalItems > 0 && <CartFAB />}</AnimatePresence>
      <BottomNav />
    </>
  );
}
