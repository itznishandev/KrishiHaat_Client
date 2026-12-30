import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import PublicShell from "./components/PublicShell";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata = {
  title: "KrishiHaat — Farm-to-Home Harvest Pre-Order Platform",
  description:
    "Pre-order upcoming seasonal harvests directly from verified Bangladeshi farmer cooperatives across 64 districts with fair farm-gate pricing and SSLCommerz security.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-canvas text-ink antialiased">
        <PublicShell>{children}</PublicShell>
      </body>
    </html>
  );
}
