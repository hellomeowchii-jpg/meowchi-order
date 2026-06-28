"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { ArrowLeft, ChevronRight, ShoppingBag, MapPin, FileText, Check } from "lucide-react";
import { useCart } from "@/stores/cart";
import { useCustomer } from "@/stores/customer";
import { DELIVERY_AREAS, WA_ADMIN, MAX_DELIVERY_SLOTS } from "@/lib/menu-data";
import { checkSlots, supabase } from "@/lib/supabase";
import { cn, getNextValidDate, isValidDate, formatDate, buildWAOrderMessage } from "@/lib/utils";
import Link from "next/link";
import { useRouter } from "next/navigation";

const slideIn: Variants = {
  hidden: { opacity: 0, x: 40 },
  show: { opacity: 1, x: 0, transition: { duration: 0.3, ease: "easeOut" } },
  exit: { opacity: 0, x: -40, transition: { duration: 0.2 } },
};

type Step = "cart" | "delivery" | "summary" | "confirm";
const STEPS: { id: Step; label: string }[] = [
  { id: "cart", label: "Keranjang" },
  { id: "delivery", label: "Pengiriman" },
  { id: "summary", label: "Ringkasan" },
  { id: "konfirmasi", label: "Konfirmasi" },
];

// ── STEP INDICATOR ──
function StepIndicator({ current }: { current: Step }) {
  const idx = STEPS.findIndex((s) => s.id === current);
  return (
    <div className="flex items-center gap-0 px-4 py-3">
      {STEPS.map((step, i) => (
        <div key={step.id} className="flex items-center flex-1 last:flex-none">
          <div className="flex flex-col items-center">
            <div className={cn(
              "w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border-2 transition-all",
              i < idx ? "bg-[#25D366] border-[#25D366] text-white" :
              i === idx ? "bg-[#0A2E5C] border-[#0A2E5C] text-white" :
              "bg-white border-[#EAEAEA] text-[#BBBBBB]"
            )}>
              {i < idx ? <Check size={12} /> : i + 1}
            </div>
            <span className={cn(
              "text-[9px] mt-0.5 whitespace-nowrap",
              i === idx ? "text-[#0A2E5C] font-semibold" : "text-[#BBBBBB]"
            )}>
              {step.label}
            </span>
          </div>
          {i < STEPS.length - 1 && (
            <div className={cn(
              "flex-1 h-[2px] mb-3 mx-1 rounded transition-all",
              i < idx ? "bg-[#25D366]" : "bg-[#EAEAEA]"
            )} />
          )}
        </div>
      ))}
    </div>
  );
}

// ── STEP 1: CART ──
function CartStep({ onNext }: { onNext: () => void }) {
  const { items, updateQty, removeItem, totalPrice } = useCart();

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-8 text-center">
        <ShoppingBag size={48} className="text-[#EAEAEA] mb-4" />
        <p className="font-semibold text-[#0A2E5C] mb-1" style={{ fontFamily: "var(--font-serif)", fontSize: 22 }}>
          Keranjang kosong
        </p>
        <p className="text-[#888] text-sm mb-6">Yuk pilih menu dulu!</p>
        <Link href="/" className="bg-[#0A2E5C] text-white px-6 py-2.5 rounded-full text-sm font-semibold">
          Lihat Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="px-4 pb-32">
      <div className="space-y-3 mt-4">
        {items.map((item) => (
          <motion.div
            key={`${item.id}-${item.variant}`}
            layout
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="bg-white rounded-2xl p-4 border border-[#EAEAEA]"
          >
            <div className="flex justify-between items-start mb-3">
              <div className="flex-1">
                <p className="font-semibold text-[#0A2E5C] text-sm">{item.name}</p>
                <p className="text-[#888] text-xs">{item.variant}</p>
              </div>
              <button
                onClick={() => removeItem(item.id, item.variant)}
                className="text-[#BBBBBB] text-xs px-2 py-1 rounded-lg hover:text-red-400 transition-colors"
              >
                Hapus
              </button>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-0 bg-[#F8F6F2] rounded-xl p-1">
                <button
                  onClick={() => updateQty(item.id, item.variant, -1)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-[#0A2E5C] font-bold active:scale-90 transition-transform"
                >
                  −
                </button>
                <motion.span
                  key={item.qty}
                  initial={{ scale: 1.3 }}
                  animate={{ scale: 1 }}
                  className="w-8 text-center font-semibold text-[#0A2E5C] text-sm"
                >
                  {item.qty}
                </motion.span>
                <button
                  onClick={() => updateQty(item.id, item.variant, 1)}
                  className="w-8 h-8 rounded-lg bg-[#0A2E5C] flex items-center justify-center text-white font-bold active:scale-90 transition-transform"
                >
                  +
                </button>
              </div>
              <motion.p
                key={item.price * item.qty}
                initial={{ scale: 1.1 }}
                animate={{ scale: 1 }}
                className="font-semibold text-[#0A2E5C]"
              >
                {item.price * item.qty} LE
              </motion.p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Minimum order notice */}
      {items.reduce((s, i) => s + i.qty, 0) < 2 && (
        <div className="mt-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-700">
          Minimum 2 item untuk delivery. Tambah 1 item lagi ya!
        </div>
      )}
    </div>
  );
}

// ── STEP 2: DELIVERY ──
function DeliveryStep({
  method, setMethod, area, setArea, address, setAddress,
  maps, setMaps, date, setDate, name, setName, wa, setWa,
  notes, setNotes, recipientMode, setRecipientMode,
  recipientName, setRecipientName, recipientWa, setRecipientWa,
  onNext, slotsFull,
}: {
  method: "delivery" | "pickup"; setMethod: (m: "delivery" | "pickup") => void;
  area: string; setArea: (a: string) => void;
  address: string; setAddress: (a: string) => void;
  maps: string; setMaps: (m: string) => void;
  date: string; setDate: (d: string) => void;
  name: string; setName: (n: string) => void;
  wa: string; setWa: (w: string) => void;
  notes: string; setNotes: (n: string) => void;
  recipientMode: "self" | "other"; setRecipientMode: (m: "self" | "other") => void;
  recipientName: string; setRecipientName: (n: string) => void;
  recipientWa: string; setRecipientWa: (w: string) => void;
  onNext: () => void; slotsFull: boolean;
}) {
  const inputClass = "w-full px-4 py-3 border border-[#EAEAEA] rounded-xl text-sm bg-white focus:outline-none focus:border-[#C7B18A] focus:ring-2 focus:ring-[#C7B18A]/20 transition-all";
  const labelClass = "block text-[11px] font-semibold text-[#0A2E5C] uppercase tracking-wider mb-1.5";

  const selectedArea = DELIVERY_AREAS.find((a) => a.label === area);

  const canNext =
    name.trim() &&
    date &&
    (method === "pickup" || (area && address.trim())) &&
    (recipientMode === "self" || (recipientName.trim() && recipientWa.trim()));

  return (
    <div className="px-4 pb-32 space-y-4 mt-4">
      {/* Metode */}
      <div>
        <label className={labelClass}>Metode Penerimaan</label>
        <div className="grid grid-cols-2 gap-2">
          {(["delivery", "pickup"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMethod(m)}
              className={cn(
                "rounded-xl p-3.5 border-2 text-left transition-all",
                method === m ? "border-[#0A2E5C] bg-[#0A2E5C]/5" : "border-[#EAEAEA] bg-white"
              )}
            >
              <p className={cn("text-sm font-semibold", method === m ? "text-[#0A2E5C]" : "text-[#333]")}>
                {m === "delivery" ? "🚚 Delivery" : "🏠 Self Pickup"}
              </p>
              <p className="text-[11px] text-[#888] mt-0.5">
                {m === "delivery" ? "Dikirim ke lokasi kamu" : "Ambil di House of Meowchi"}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Nama */}
      <div>
        <label className={labelClass}>Nama Pemesan *</label>
        <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama kamu" />
      </div>

      {/* WA */}
      <div>
        <label className={labelClass}>No. WhatsApp</label>
        <input className={inputClass} value={wa} onChange={(e) => setWa(e.target.value)} placeholder="08xxxxxxxxxx" type="tel" />
      </div>

      {/* Tanggal */}
      <div>
        <label className={labelClass}>Tanggal Pengiriman *</label>
        <input
          type="date" className={inputClass} value={date}
          min={new Date().toISOString().split("T")[0]}
          onChange={(e) => setDate(e.target.value)}
        />
        {slotsFull && (
          <p className="text-red-500 text-xs mt-1">Slot delivery tanggal ini sudah penuh (40/40)</p>
        )}
      </div>

      {/* Delivery fields */}
      <AnimatePresence>
        {method === "delivery" && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-4 overflow-hidden"
          >
            <div>
              <label className={labelClass}>Area Pengiriman *</label>
              <select
                className={inputClass}
                value={area}
                onChange={(e) => setArea(e.target.value)}
              >
                <option value="">— Pilih area —</option>
                {DELIVERY_AREAS.map((a) => (
                  <option key={a.label} value={a.label}>{a.label} · {a.fee} LE</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Alamat Lengkap *</label>
              <textarea
                className={cn(inputClass, "h-20 resize-none")}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Nama jalan, gedung, nomor kamar, dll"
              />
            </div>
            <div>
              <label className={labelClass}>Link Google Maps <span className="text-[#BBBBBB] normal-case font-normal">(opsional)</span></label>
              <input className={inputClass} value={maps} onChange={(e) => setMaps(e.target.value)} placeholder="https://maps.app.goo.gl/..." />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Penerima */}
      <div>
        <label className={labelClass}>Pesanan Untuk</label>
        <div className="grid grid-cols-2 gap-2">
          {(["self", "other"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setRecipientMode(m)}
              className={cn(
                "rounded-xl p-3 border-2 text-sm font-medium transition-all",
                recipientMode === m ? "border-[#0A2E5C] bg-[#0A2E5C]/5 text-[#0A2E5C]" : "border-[#EAEAEA] text-[#888]"
              )}
            >
              {m === "self" ? "👤 Diri sendiri" : "🎁 Orang lain"}
            </button>
          ))}
        </div>
        <AnimatePresence>
          {recipientMode === "other" && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-3 space-y-3 overflow-hidden"
            >
              <input className={inputClass} value={recipientName} onChange={(e) => setRecipientName(e.target.value)} placeholder="Nama penerima" />
              <input className={inputClass} value={recipientWa} onChange={(e) => setRecipientWa(e.target.value)} placeholder="No. WA penerima" type="tel" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Catatan */}
      <div>
        <label className={labelClass}>Catatan untuk Driver <span className="text-[#BBBBBB] normal-case font-normal">(opsional)</span></label>
        <textarea
          className={cn(inputClass, "h-16 resize-none")}
          value={notes} onChange={(e) => setNotes(e.target.value)}
          placeholder="Contoh: Tolong hubungi sebelum sampai"
        />
      </div>
    </div>
  );
}

// ── STEP 3: SUMMARY ──
function SummaryStep({
  method, area, address, maps, date, name, wa,
  notes, recipientMode, recipientName, recipientWa,
}: {
  method: "delivery" | "pickup"; area: string; address: string; maps: string;
  date: string; name: string; wa: string; notes: string;
  recipientMode: "self" | "other"; recipientName: string; recipientWa: string;
}) {
  const { items, totalPrice } = useCart();
  const selectedArea = DELIVERY_AREAS.find((a) => a.label === area);
  const deliveryFee = method === "delivery" ? (selectedArea?.fee ?? 0) : 0;
  const total = totalPrice() + deliveryFee;

  const Row = ({ label, val }: { label: string; val: string }) => (
    <div className="flex justify-between py-2 border-b border-[#F0EDE8] last:border-0">
      <span className="text-[#888] text-sm">{label}</span>
      <span className="text-[#0A2E5C] text-sm font-medium text-right max-w-[60%]">{val}</span>
    </div>
  );

  return (
    <div className="px-4 pb-32 space-y-4 mt-4">
      {/* Info order */}
      <div className="bg-white rounded-2xl p-4 border border-[#EAEAEA]">
        <p className="text-[10px] tracking-wider uppercase text-[#C7B18A] mb-3 font-medium">Info Pesanan</p>
        <Row label="Pemesan" val={name} />
        {wa && <Row label="WhatsApp" val={wa} />}
        <Row label="Tanggal" val={formatDate(date)} />
        <Row label="Metode" val={method === "delivery" ? "🚚 Delivery" : "🏠 Self Pickup"} />
        {method === "delivery" && <Row label="Area" val={area} />}
        {method === "delivery" && <Row label="Alamat" val={address} />}
        {recipientMode === "other" && <Row label="Penerima" val={recipientName} />}
        {notes && <Row label="Catatan" val={notes} />}
      </div>

      {/* Items */}
      <div className="bg-white rounded-2xl p-4 border border-[#EAEAEA]">
        <p className="text-[10px] tracking-wider uppercase text-[#C7B18A] mb-3 font-medium">Item Pesanan</p>
        {items.map((item) => (
          <div key={`${item.id}-${item.variant}`} className="flex justify-between py-2 border-b border-[#F0EDE8] last:border-0">
            <span className="text-[#333] text-sm flex-1">
              {item.name} <span className="text-[#BBB] text-xs">({item.variant})</span> ×{item.qty}
            </span>
            <span className="text-[#0A2E5C] text-sm font-medium">{item.price * item.qty} LE</span>
          </div>
        ))}
      </div>

      {/* Total */}
      <div className="bg-[#0A2E5C] rounded-2xl p-4 text-white">
        <div className="flex justify-between mb-2">
          <span className="text-white/60 text-sm">Subtotal</span>
          <span className="text-sm">{totalPrice()} LE</span>
        </div>
        {method === "delivery" && (
          <div className="flex justify-between mb-3">
            <span className="text-white/60 text-sm">Ongkir ({area})</span>
            <span className="text-sm">{deliveryFee} LE</span>
          </div>
        )}
        <div className="flex justify-between border-t border-white/20 pt-3">
          <span className="font-semibold" style={{ fontFamily: "var(--font-serif)", fontSize: 18 }}>Total Bayar</span>
          <motion.span
            key={total}
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
            className="text-[#C7B18A] font-bold text-lg"
          >
            {total} LE
          </motion.span>
        </div>
      </div>
    </div>
  );
}

// ── MAIN CHECKOUT ──
export default function CheckoutPage() {
  const router = useRouter();
  const { items, totalPrice, clearCart } = useCart();
  const { customer, primaryAddress } = useCustomer();

  const [step, setStep] = useState<Step>("cart");
  const [method, setMethod] = useState<"delivery" | "pickup">("delivery");
  const [area, setArea] = useState("");
  const [address, setAddress] = useState(primaryAddress?.address ?? "");
  const [maps, setMaps] = useState(primaryAddress?.maps_link ?? "");
  const [date, setDate] = useState(getNextValidDate());
  const [name, setName] = useState(customer?.name ?? "");
  const [wa, setWa] = useState(customer?.wa_number ?? "");
  const [notes, setNotes] = useState("");
  const [recipientMode, setRecipientMode] = useState<"self" | "other">("self");
  const [recipientName, setRecipientName] = useState("");
  const [recipientWa, setRecipientWa] = useState("");
  const [slotsFull, setSlotsFull] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Pre-fill area from primary address
  useEffect(() => {
    if (primaryAddress?.area) setArea(primaryAddress.area);
  }, [primaryAddress]);

  // Check slots when date changes
  useEffect(() => {
    if (!date || method !== "delivery") return;
    checkSlots(date).then((count) => setSlotsFull(count >= MAX_DELIVERY_SLOTS));
  }, [date, method]);

  const selectedArea = DELIVERY_AREAS.find((a) => a.label === area);
  const deliveryFee = method === "delivery" ? (selectedArea?.fee ?? 0) : 0;
  const total = totalPrice() + deliveryFee;
  const totalItems = items.reduce((s, i) => s + i.qty, 0);

  const canProceedFromCart =
    totalItems >= (method === "delivery" ? 2 : 1);

  const canProceedFromDelivery =
    name.trim() && date &&
    (method === "pickup" || (area && address.trim())) &&
    (recipientMode === "self" || (recipientName.trim() && recipientWa.trim())) &&
    !slotsFull;

  const handleConfirm = async () => {
    setSubmitting(true);
    const orderData = {
      customer_name: name,
      customer_wa: wa || null,
      delivery_date: date,
      method,
      area: method === "delivery" ? area : null,
      address: method === "delivery" ? address : null,
      maps_link: maps || null,
      recipient_name: recipientMode === "other" ? recipientName : null,
      recipient_wa: recipientMode === "other" ? recipientWa : null,
      items: items.map((i) => ({ name: i.name, variant: i.variant, qty: i.qty, price: i.price })),
      subtotal: totalPrice(),
      delivery_fee: deliveryFee,
      total,
      notes: notes || null,
      status_production: "pending",
      status_delivery: "pending",
    };

    try {
      await supabase.from("orders").insert(orderData);
    } catch { /* WA still opens even if DB fails */ }

    const waMsg = buildWAOrderMessage({
      name, wa, date, method,
      area: method === "delivery" ? area : undefined,
      address: method === "delivery" ? address : undefined,
      maps: maps || undefined,
      recipientName: recipientMode === "other" ? recipientName : undefined,
      recipientWa: recipientMode === "other" ? recipientWa : undefined,
      cart: items.map((i) => ({ name: i.name, variant: i.variant, qty: i.qty, price: i.price })),
      notes: notes || undefined,
      deliveryFee,
    });

    window.open(`https://wa.me/${WA_ADMIN}?text=${encodeURIComponent(waMsg)}`, "_blank");
    clearCart();
    setTimeout(() => router.push("/thankyou"), 600);
  };

  const stepIdx = STEPS.findIndex((s) => s.id === step);

  const nextStep = () => {
    const order: Step[] = ["cart", "delivery", "summary", "confirm"];
    const idx = order.indexOf(step);
    if (idx < order.length - 1) setStep(order[idx + 1] as Step);
  };

  const prevStep = () => {
    const order: Step[] = ["cart", "delivery", "summary", "confirm"];
    const idx = order.indexOf(step);
    if (idx > 0) setStep(order[idx - 1] as Step);
  };

  const canNext =
    step === "cart" ? canProceedFromCart :
    step === "delivery" ? !!canProceedFromDelivery :
    step === "summary" ? true : false;

  return (
    <div className="min-h-screen bg-[#F8F6F2] flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-[#EAEAEA] sticky top-0 z-30">
        <div className="flex items-center gap-3 px-4 pt-3 pb-1">
          <button onClick={step === "cart" ? () => router.push("/") : prevStep}
            className="w-9 h-9 rounded-xl bg-[#F8F6F2] flex items-center justify-center active:scale-90 transition-transform">
            <ArrowLeft size={18} className="text-[#0A2E5C]" />
          </button>
          <p className="font-semibold text-[#0A2E5C] text-base" style={{ fontFamily: "var(--font-serif)" }}>
            {step === "cart" ? "Keranjang" :
             step === "delivery" ? "Detail Pengiriman" :
             step === "summary" ? "Ringkasan" : "Konfirmasi"}
          </p>
        </div>
        <StepIndicator current={step} />
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          <motion.div key={step} variants={slideIn} initial="hidden" animate="show" exit="exit">
            {step === "cart" && <CartStep onNext={nextStep} />}
            {step === "delivery" && (
              <DeliveryStep
                method={method} setMethod={setMethod}
                area={area} setArea={setArea}
                address={address} setAddress={setAddress}
                maps={maps} setMaps={setMaps}
                date={date} setDate={setDate}
                name={name} setName={setName}
                wa={wa} setWa={setWa}
                notes={notes} setNotes={setNotes}
                recipientMode={recipientMode} setRecipientMode={setRecipientMode}
                recipientName={recipientName} setRecipientName={setRecipientName}
                recipientWa={recipientWa} setRecipientWa={setRecipientWa}
                onNext={nextStep} slotsFull={slotsFull}
              />
            )}
            {step === "summary" && (
              <SummaryStep
                method={method} area={area} address={address} maps={maps}
                date={date} name={name} wa={wa} notes={notes}
                recipientMode={recipientMode} recipientName={recipientName} recipientWa={recipientWa}
              />
            )}
            {step === "confirm" && (
              <div className="flex flex-col items-center justify-center py-16 px-8 text-center">
                <div className="w-20 h-20 bg-[#EDE3D3] rounded-full flex items-center justify-center mb-4">
                  <span className="text-4xl">🐱</span>
                </div>
                <p className="font-semibold text-[#0A2E5C] mb-2" style={{ fontFamily: "var(--font-serif)", fontSize: 22 }}>
                  Semua sudah benar?
                </p>
                <p className="text-[#888] text-sm leading-relaxed">
                  Klik konfirmasi untuk buka WhatsApp dan kirim pesanan ke Meowchi
                </p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom button */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-[min(430px,100vw)] bg-white border-t border-[#EAEAEA] p-4">
        {step !== "confirm" ? (
          <motion.button
            onClick={nextStep}
            disabled={!canNext}
            whileTap={canNext ? { scale: 0.97 } : {}}
            className={cn(
              "w-full py-4 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 transition-all",
              canNext ? "bg-[#0A2E5C] text-white" : "bg-[#EAEAEA] text-[#BBBBBB] cursor-not-allowed"
            )}
          >
            {step === "summary" ? "Lanjut ke Konfirmasi" : "Lanjutkan"}
            <ChevronRight size={18} />
          </motion.button>
        ) : (
          <motion.button
            onClick={handleConfirm}
            disabled={submitting}
            whileTap={{ scale: 0.97 }}
            className="w-full py-4 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 bg-[#25D366] text-white"
          >
            {submitting ? "Memproses..." : (
              <>
                <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white" aria-hidden>
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
                  <path d="M12 0C5.373 0 0 5.373 0 12c0 2.136.566 4.14 1.545 5.875L0 24l6.336-1.51A11.954 11.954 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.799 9.799 0 01-5.031-1.383l-.36-.214-3.762.897.953-3.669-.234-.374A9.771 9.771 0 012.182 12C2.182 6.57 6.57 2.182 12 2.182S21.818 6.57 21.818 12 17.43 21.818 12 21.818z"/>
                </svg>
                Konfirmasi & Kirim ke WhatsApp
              </>
            )}
          </motion.button>
        )}
      </div>
    </div>
  );
}
