import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatCurrency(amount: number): string {
  return `${amount} LE`;
}

export function getNextValidDate(): string {
  const now = new Date();
  const cutoff = new Date(now);
  cutoff.setHours(12, 0, 0, 0);
  let d = new Date(now);
  if (now >= cutoff) d.setDate(d.getDate() + 1);
  while (d.getDay() === 5 || d.getDay() === 6) d.setDate(d.getDate() + 1);
  return d.toISOString().split("T")[0];
}

export function isValidDate(dateStr: string): boolean {
  const d = new Date(dateStr + "T00:00:00");
  return d.getDay() !== 5 && d.getDay() !== 6;
}

export function formatWA(wa: string): string {
  return wa.replace(/\D/g, "").replace(/^0/, "62");
}

export function buildWAOrderMessage(order: {
  name: string;
  wa?: string;
  date: string;
  method: "delivery" | "pickup";
  area?: string;
  address?: string;
  maps?: string;
  recipientName?: string;
  recipientWa?: string;
  cart: { name: string; variant?: string; qty: number; price: number }[];
  notes?: string;
  deliveryFee: number;
}): string {
  const subtotal = order.cart.reduce((s, i) => s + i.price * i.qty, 0);
  const total = subtotal + order.deliveryFee;

  let msg = "🐱 *PESANAN MEOWCHI*\n━━━━━━━━━━━━━━━━━\n\n";
  msg += `👤 *Pemesan:* ${order.name}\n`;
  if (order.wa) msg += `📱 *WA:* ${order.wa}\n`;
  msg += `📅 *Tanggal:* ${formatDate(order.date)}\n`;

  if (order.method === "delivery") {
    msg += `🚚 *Metode:* Delivery\n🗺️ *Area:* ${order.area}\n📍 *Alamat:* ${order.address}\n`;
    if (order.maps) msg += `🔗 *Maps:* ${order.maps}\n`;
  } else {
    msg += `🏠 *Metode:* Self Pickup\n`;
  }

  if (order.recipientName) {
    msg += `🎁 *Penerima:* ${order.recipientName}\n`;
    if (order.recipientWa) msg += `📱 *WA Penerima:* ${order.recipientWa}\n`;
  }

  msg += "\n🍽️ *Pesanan:*\n";
  order.cart.forEach((item) => {
    msg += `• ${item.name}${item.variant ? ` (${item.variant})` : ""} x${item.qty} = ${item.price * item.qty} LE\n`;
  });

  msg += `\n💰 *Subtotal:* ${subtotal} LE\n`;
  if (order.deliveryFee > 0) msg += `🚚 *Ongkir:* ${order.deliveryFee} LE\n`;
  msg += `✅ *Total Bayar:* ${total} LE\n`;
  if (order.notes) msg += `\n📝 *Catatan:* ${order.notes}\n`;
  msg += "\n_Dikirim via order-meowchi.vercel.app_";

  return msg;
}
