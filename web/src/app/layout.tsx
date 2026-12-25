import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Breach402 | Stellar MPP AI Vault Arena",
  description:
    "Adversarial AI vault arena powered by Stellar MPP off-chain payment channels settled in a single Soroban transaction.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Instrument+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased bg-[#0b0b0c] text-[#f2efe9] selection:bg-[#ff5722]/25 selection:text-[#f2efe9]">
        {children}
      </body>
    </html>
  );
}
