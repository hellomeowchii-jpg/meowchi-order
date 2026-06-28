import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseKey);

export type Order = {
  id: string;
  created_at: string;
  customer_name: string;
  customer_wa: string | null;
  delivery_date: string;
  method: "delivery" | "pickup";
  area: string | null;
  address: string | null;
  maps_link: string | null;
  pickup_time: string | null;
  recipient_name: string | null;
  recipient_wa: string | null;
  items: { name: string; variant: string | null; qty: number; price: number }[];
  subtotal: number;
  delivery_fee: number;
  total: number;
  notes: string | null;
  driver_note: string | null;
  delivery_order: number | null;
  color_label: string | null;
  payment_method: string | null;
  payment_amount: string | null;
  delivered_at: string | null;
  status_production: "pending" | "done";
  status_delivery: "pending" | "done" | "cancelled";
};

export type Customer = {
  wa_number: string;
  name: string;
  created_at: string;
  stamp_count: number;
};

export type CustomerAddress = {
  id: string;
  customer_wa: string;
  area: string;
  address: string;
  maps_link: string | null;
  is_primary: boolean;
  created_at: string;
};

export async function checkSlots(dateStr: string): Promise<number> {
  try {
    const { data, error } = await supabase
      .from("orders")
      .select("id")
      .eq("delivery_date", dateStr)
      .eq("method", "delivery");
    if (error) return 0;
    return data?.length ?? 0;
  } catch {
    return 0;
  }
}

export async function getHolidays(): Promise<{ start_date: string; end_date: string | null }[]> {
  const { data } = await supabase.from("holidays").select("start_date, end_date");
  return data ?? [];
}

export async function getCustomer(waNumber: string): Promise<Customer | null> {
  const { data } = await supabase
    .from("customers")
    .select("*")
    .eq("wa_number", waNumber)
    .single();
  return data ?? null;
}

export async function upsertCustomer(wa: string, name: string): Promise<Customer | null> {
  const { data } = await supabase
    .from("customers")
    .upsert({ wa_number: wa, name }, { onConflict: "wa_number", ignoreDuplicates: false })
    .select()
    .single();
  return data ?? null;
}

export async function getCustomerAddresses(waNumber: string): Promise<CustomerAddress[]> {
  const { data } = await supabase
    .from("customer_addresses")
    .select("*")
    .eq("customer_wa", waNumber)
    .order("is_primary", { ascending: false });
  return data ?? [];
}

export async function getPrimaryAddress(waNumber: string): Promise<CustomerAddress | null> {
  const { data } = await supabase
    .from("customer_addresses")
    .select("*")
    .eq("customer_wa", waNumber)
    .eq("is_primary", true)
    .single();
  return data ?? null;
}

export async function saveAddress(
  waNumber: string,
  address: { area: string; address: string; maps_link?: string; is_primary?: boolean }
): Promise<CustomerAddress | null> {
  if (address.is_primary) {
    await supabase
      .from("customer_addresses")
      .update({ is_primary: false })
      .eq("customer_wa", waNumber);
  }
  const { data } = await supabase
    .from("customer_addresses")
    .insert({ customer_wa: waNumber, ...address })
    .select()
    .single();
  return data ?? null;
}

export async function getCustomerOrders(waNumber: string): Promise<Order[]> {
  const { data } = await supabase
    .from("orders")
    .select("*")
    .eq("customer_wa", waNumber)
    .order("created_at", { ascending: false });
  return data ?? [];
}
