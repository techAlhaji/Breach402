import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Breach402 | AI Vault Arena on Stellar MPP Session Mode",
  description:
    "High-frequency AI red-team arena powered by Stellar MPP off-chain payment channels settled in a single Soroban transaction.",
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
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased bg-[#0d0f11] text-[#e6e8eb] selection:bg-[#14b8a6]/25 selection:text-[#e6e8eb]">
        {children}
      </body>
    </html>
  );
}
