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
    <div className="min-h-screen flex flex-col bg-[#0b0b0c] text-[#f2efe9]">
      <header className="h-12 border-b border-[rgba(242,239,233,0.08)] bg-[#0b0b0c]">
        <div className="max-w-[1380px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 text-[#f2efe9]">
            <span className="h-6 w-6 border border-[rgba(242,239,233,0.16)] bg-[#111113] rounded-[2px] flex items-center justify-center text-[#ff5722]">
              <VaultMark className="h-3.5 w-3.5" />
            </span>
            <span className="text-sm font-semibold tracking-tight">
              BREACH<span className="font-mono text-[#ff5722]">402</span>
            </span>
          </Link>
          <nav className="flex items-center gap-5 text-xs text-[#9e9b94]">
            <Link href="/" className="hover:text-[#f2efe9] transition-colors">
              Arena
            </Link>
            <Link href="/terms" className="text-[#f2efe9] font-medium">
              Terms
            </Link>
            <Link href="/privacy" className="hover:text-[#f2efe9] transition-colors">
              Privacy
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-[760px] w-full mx-auto px-4 sm:px-6 py-12">
        <div className="border-b border-[rgba(242,239,233,0.08)] pb-6">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#ff5722]">
            Legal Documentation
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-[#f2efe9]">
            Terms of Service
          </h1>
          <p className="mt-2 text-xs font-mono text-[#66635d]">
            Effective Date: December 2026
          </p>
        </div>

        <div className="mt-8 space-y-8 text-sm leading-relaxed text-[#9e9b94]">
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
