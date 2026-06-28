export type MenuVariant = {
  label: string;
  price: number;
};

export type MenuItem = {
  id: string;
  name: string;
  description: string;
  variants: MenuVariant[];
  image?: string;
};

export type MenuCategory = {
  id: string;
  name: string;
  emoji: string;
  tagline: string;
  image: string;
  available: boolean;
  availableFrom?: string; // "Oktober 2026"
  items: MenuItem[];
};

export const MENU: MenuCategory[] = [
  {
    id: "dimsum",
    name: "Dimsum",
    emoji: "🥟",
    tagline: "Lembut & Gurih",
    image: "/images/categories/dimsum.jpg",
    available: true,
    items: [
      {
        id: "dimsum-original",
        name: "Dimsum Original",
        description: "Dimsum ayam udang dengan kulit lembut",
        variants: [
          { label: "4 pcs", price: 75 },
          { label: "6 pcs", price: 100 },
        ],
      },
      {
        id: "dimsum-mentai",
        name: "Dimsum Mentai",
        description: "Dengan topping saus mentai spesial Meowchi",
        variants: [
          { label: "4 pcs", price: 85 },
          { label: "6 pcs", price: 115 },
        ],
      },
      {
        id: "dimsum-katsuobushi",
        name: "Dimsum Katsuobushi",
        description: "Topping katsuobushi yang harum dan umami",
        variants: [
          { label: "4 pcs", price: 90 },
          { label: "6 pcs", price: 115 },
        ],
      },
      {
        id: "dimsum-cheese",
        name: "Dimsum Cheese",
        description: "Dengan lelehan keju yang creamy",
        variants: [
          { label: "4 pcs", price: 90 },
          { label: "6 pcs", price: 120 },
        ],
      },
      {
        id: "dimsum-mix",
        name: "Dimsum Mix",
        description: "Kombinasi berbagai topping pilihan",
        variants: [
          { label: "4 pcs", price: 90 },
          { label: "6 pcs", price: 120 },
        ],
      },
      {
        id: "dimsum-party",
        name: "Party Box",
        description: "16 pcs dimsum pilihan untuk berbagi",
        variants: [{ label: "16 pcs", price: 310 }],
      },
      {
        id: "dimsum-family",
        name: "Family Box",
        description: "26 pcs dimsum pilihan untuk keluarga",
        variants: [{ label: "26 pcs", price: 485 }],
      },
    ],
  },
  {
    id: "mochi-cream",
    name: "Mochi Cream",
    emoji: "🍡",
    tagline: "Manis & Lembut",
    image: "/images/categories/mochi.jpg",
    available: false,
    availableFrom: "Oktober 2026",
    items: [
      {
        id: "mochi-tiramisu",
        name: "Tiramisu",
        description: "Mochi lembut dengan krim tiramisu yang creamy",
        variants: [
          { label: "Whipped Cream", price: 40 },
          { label: "Cheese Cream", price: 48 },
        ],
      },
      {
        id: "mochi-durian",
        name: "Durian",
        description: "Cita rasa durian autentik yang khas",
        variants: [
          { label: "Whipped Cream", price: 40 },
          { label: "Cheese Cream", price: 48 },
        ],
      },
      {
        id: "mochi-blueberry",
        name: "Blueberry",
        description: "Segar dengan isian blueberry yang melimpah",
        variants: [
          { label: "Whipped Cream", price: 40 },
          { label: "Cheese Cream", price: 48 },
        ],
      },
      {
        id: "mochi-chocolate",
        name: "Chocolate",
        description: "Cokelat premium yang memanjakan lidah",
        variants: [
          { label: "Whipped Cream", price: 40 },
          { label: "Cheese Cream", price: 48 },
        ],
      },
      {
        id: "mochi-oreo",
        name: "Oreo",
        description: "Krunch oreo dengan krim lembut di dalamnya",
        variants: [
          { label: "Whipped Cream", price: 40 },
          { label: "Cheese Cream", price: 48 },
        ],
      },
    ],
  },
  {
    id: "mochi-bites",
    name: "Mochi Bites",
    emoji: "🫐",
    tagline: "Gigit, Nikmati",
    image: "/images/categories/mochi-bites.jpg",
    available: false,
    availableFrom: "Oktober 2026",
    items: [
      {
        id: "bites-chocoreo",
        name: "Chocoreo",
        description: "Perpaduan cokelat dan oreo yang sempurna",
        variants: [
          { label: "9 pcs", price: 69 },
          { label: "12 pcs", price: 79 },
        ],
      },
      {
        id: "bites-blueberry",
        name: "Blueberry",
        description: "Segar manis blueberry dalam sekali gigit",
        variants: [
          { label: "9 pcs", price: 69 },
          { label: "12 pcs", price: 79 },
        ],
      },
      {
        id: "bites-vanilla",
        name: "Vanilla",
        description: "Klasik dan lembut, selalu pas di lidah",
        variants: [
          { label: "9 pcs", price: 69 },
          { label: "12 pcs", price: 79 },
        ],
      },
      {
        id: "bites-durian",
        name: "Durian",
        description: "Aroma khas durian dalam bites mungil",
        variants: [
          { label: "9 pcs", price: 69 },
          { label: "12 pcs", price: 79 },
        ],
      },
      {
        id: "bites-mix",
        name: "Mix Bites",
        description: "Kombinasi berbagai rasa dalam satu box",
        variants: [
          { label: "9 pcs", price: 69 },
          { label: "12 pcs", price: 79 },
        ],
      },
    ],
  },
  {
    id: "mentai-rice",
    name: "Mentai Rice",
    emoji: "🍚",
    tagline: "Creamy & Rich",
    image: "/images/categories/mentai-rice.jpg",
    available: false,
    availableFrom: "Oktober 2026",
    items: [
      {
        id: "mentai-crabstick",
        name: "Crabstick",
        description: "Nasi mentai dengan topping crabstick pilihan",
        variants: [{ label: "1 porsi", price: 70 }],
      },
      {
        id: "mentai-chicken",
        name: "Chicken Strip",
        description: "Nasi tepat waktu dengan chicken strip renyah",
        variants: [{ label: "1 porsi", price: 85 }],
      },
      {
        id: "mentai-smokebeef",
        name: "Smoked Beef",
        description: "Smoked beef lembut dengan saus mentai khas",
        variants: [{ label: "1 porsi", price: 85 }],
      },
      {
        id: "mentai-tuna",
        name: "Tuna",
        description: "Tuna pilihan dengan topping mentai melimpah",
        variants: [{ label: "1 porsi", price: 85 }],
      },
    ],
  },
  {
    id: "bundle",
    name: "Bundle",
    emoji: "🎁",
    tagline: "Lebih Hemat",
    image: "/images/categories/bundle.jpg",
    available: false,
    availableFrom: "Oktober 2026",
    items: [
      {
        id: "bundle-nyamnyam",
        name: "Nyam-Nyam",
        description: "Dimsum Mentai 4pcs + Mochi Whipped Cream",
        variants: [{ label: "1 paket", price: 120 }],
      },
      {
        id: "bundle-meowlicious",
        name: "Meowlicious",
        description: "Dimsum Mentai 6pcs + Mochi Whipped + Mentai Rice Chicken",
        variants: [{ label: "1 paket", price: 230 }],
      },
    ],
  },
];

export const DELIVERY_AREAS: { label: string; fee: number }[] = [
  { label: "Asyir", fee: 10 },
  { label: "Mahkamah – Sabi", fee: 20 },
  { label: "Gamaliya – Buuts", fee: 25 },
  { label: "Darb Ahmar – Aslan", fee: 30 },
];

export const WA_ADMIN = "+201507137065";
export const MAX_DELIVERY_SLOTS = 40;
export const STAMP_GOAL = 5;
export const IG_URL = "https://www.instagram.com/hello_meowchi";
export const WA_GROUP_URL = "https://chat.whatsapp.com/Kc5OmyQTCMt7jJEq6VailF";
export const FEEDBACK_URL = "https://feed-ten-sigma.vercel.app/";
export const MAPS_URL = "https://maps.app.goo.gl/BpEJhvadFGaEvkEm9";
