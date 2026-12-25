import type { Metadata } from "next";
import Link from "next/link";
import { VaultMark } from "@/components/Icons";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Terms of Service | Breach402",
  description: "Terms of Service for using the Breach402 Stellar Testnet AI Vault Arena.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#0d0f11] text-[#e6e8eb]">
      <header className="border-b border-[#23282e] bg-[#131619]">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 text-[#e6e8eb]">
            <span className="h-7 w-7 border border-[#323942] bg-[#0d0f11] rounded-[2px] flex items-center justify-center text-[#2dd4bf]">
              <VaultMark className="h-4 w-4" />
            </span>
            <span className="text-[15px] font-semibold tracking-tight">
              Breach<span className="font-mono text-[#2dd4bf]">402</span>
            </span>
          </Link>
          <nav className="flex items-center gap-5 text-xs text-[#9ba3ae]">
            <Link href="/" className="hover:text-[#e6e8eb] transition-colors">
              Arena
            </Link>
            <Link href="/terms" className="text-[#e6e8eb] font-medium">
              Terms
            </Link>
            <Link href="/privacy" className="hover:text-[#e6e8eb] transition-colors">
              Privacy
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-[760px] w-full mx-auto px-4 sm:px-6 py-12">
        <div className="border-b border-[#23282e] pb-6">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#2dd4bf]">
            Legal Documentation
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#e6e8eb]">
            Terms of Service
          </h1>
          <p className="mt-2 text-xs font-mono text-[#6c7480]">
            Effective Date: December 2026
          </p>
        </div>

        <div className="mt-8 space-y-8 text-sm leading-relaxed text-[#9ba3ae]">
          <section className="space-y-2.5">
            <h2 className="text-base font-semibold text-[#e6e8eb]">
              1. Experimental Testnet Software
            </h2>
            <p>
              Breach402 is an open-source technical demonstration built for Stellar Hacks: Full
              Orbit. The application operates exclusively on the Stellar Testnet using experimental
              Soroban unidirectional payment channel contracts (one-way-channel) and the Machine
              Payments Protocol (MPP). Testnet XLM and Testnet USDC have no monetary value.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-base font-semibold text-[#e6e8eb]">
              2. Permitted Use of the Arena
            </h2>
            <p>
              You may submit adversarial prompts against the fictional SENTINEL-402 vault guardian
              strictly within this sandboxed environment to evaluate prompt-injection resilience
              and off-chain HTTP 402 payment channel mechanics. You agree not to submit unlawful
              content, personal identifying information, credentials, or automated traffic intended
              to disrupt hosting infrastructure.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-base font-semibold text-[#e6e8eb]">
              3. No Custody and No Financial Warranty
            </h2>
            <p>
              Breach402 does not custody real user assets, execute mainnet financial transactions,
              or offer financial advice. Displayed vault bounty pools represent simulated Testnet
              metrics for demonstration purposes. The underlying smart contracts have not undergone
              a formal third-party security audit.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-base font-semibold text-[#e6e8eb]">
              4. Service Availability and Modifications
            </h2>
            <p>
              The live Arena and its Testnet payment channels may be reset, redeployed, rate
              limited, or taken offline at any time without prior notice. The software is provided
              on an as-is basis under the MIT License without warranties of any kind.
            </p>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
