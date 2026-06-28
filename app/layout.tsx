import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Meowchi — Delight in Every Bite",
  description: "Dimsum, mochi, dan mentai rice homemade. Freshly made setiap hari untuk kamu.",
  icons: { icon: "/favicon.ico" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#0A2E5C",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="grain">
        <div className="mx-auto max-w-[430px] min-h-screen relative bg-[#F8F6F2] overflow-x-hidden">
          {children}
        </div>
      </body>
    </html>
  );
}
