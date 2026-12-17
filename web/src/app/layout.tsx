import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Breach402 — AI Vault Arena | Stellar MPP Session Mode",
  description:
    "High-frequency AI Jailbreak Arena powered by Stellar MPP off-chain payment channels settled in a single Soroban transaction.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="font-sans antialiased bg-[#06080d] text-slate-100 cyber-grid selection:bg-emerald-500/30 selection:text-emerald-200">
        {children}
      </body>
    </html>
  );
}
