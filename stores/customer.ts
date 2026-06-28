import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Customer, CustomerAddress } from "@/lib/supabase";

type CustomerStore = {
  wa: string | null;
  customer: Customer | null;
  addresses: CustomerAddress[];
  primaryAddress: CustomerAddress | null;

  setCustomer: (customer: Customer, addresses: CustomerAddress[]) => void;
  setWa: (wa: string) => void;
  updateAddresses: (addresses: CustomerAddress[]) => void;
  logout: () => void;
  isLoggedIn: () => boolean;
};

export const useCustomer = create<CustomerStore>()(
  persist(
    (set, get) => ({
      wa: null,
      customer: null,
      addresses: [],
      primaryAddress: null,

      setCustomer: (customer, addresses) => {
        const primary = addresses.find((a) => a.is_primary) ?? null;
        set({ customer, addresses, primaryAddress: primary, wa: customer.wa_number });
      },

      setWa: (wa) => set({ wa }),

      updateAddresses: (addresses) => {
        const primary = addresses.find((a) => a.is_primary) ?? null;
        set({ addresses, primaryAddress: primary });
      },

      logout: () => set({ wa: null, customer: null, addresses: [], primaryAddress: null }),

      isLoggedIn: () => !!get().customer,
    }),
    {
      name: "meowchi-customer",
      partialize: (state) => ({ wa: state.wa }),
    }
  )
);
