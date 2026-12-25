import type { Metadata } from "next";
import Link from "next/link";
import { VaultMark } from "@/components/Icons";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Privacy Policy | Breach402",
  description: "Privacy Policy describing how Breach402 processes prompts and Testnet telemetry.",
};

export default function PrivacyPage() {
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
            <Link href="/terms" className="hover:text-[#f2efe9] transition-colors">
              Terms
            </Link>
            <Link href="/privacy" className="text-[#f2efe9] font-medium">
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
            Privacy Policy
          </h1>
          <p className="mt-2 text-xs font-mono text-[#66635d]">
            Effective Date: December 2026
          </p>
        </div>

        <div className="mt-8 space-y-8 text-sm leading-relaxed text-[#9e9b94]">
          <section className="space-y-2.5">
            <h2 className="text-base font-semibold text-[#e6e8eb]">
              1. Information Processed
            </h2>
            <p>
              Breach402 does not require user accounts, emails, wallet sign-in, or analytics
              cookies. When you submit a prompt in the Arena, the prompt text, guardian response,
              evaluation verdict, and corresponding Stellar Testnet MPP commitment metadata are
              temporarily stored in the active server session log and broadcast to connected
              Server-Sent Event listeners.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-base font-semibold text-[#e6e8eb]">
              2. Third-Party Infrastructure
            </h2>
            <p>
              Submitted prompts are forwarded to the Google Gemini API to generate responses from
              SENTINEL-402. Payment channel simulations and batch settlement transactions are
              submitted to public Stellar Testnet Soroban RPC nodes. On-chain settlement
              transactions are permanently public on the Stellar Testnet ledger.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-base font-semibold text-[#e6e8eb]">
              3. Do Not Submit Sensitive Data
            </h2>
            <p>
              Because submitted prompts and responses are visible in the shared Arena transcript,
              you should never enter personal data, passwords, private keys, or confidential
              information into the prompt composer.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-base font-semibold text-[#e6e8eb]">
              4. Data Retention
            </h2>
            <p>
              Off-chain session transcripts are ephemeral and cleared when the backend container
              restarts or when a new Testnet payment channel is deployed. Standard HTTP access logs
              may be retained temporarily by our hosting providers (Vercel and Render) for
              operational security.
            </p>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
