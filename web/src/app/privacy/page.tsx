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
            <Link href="/terms" className="hover:text-[#e6e8eb] transition-colors">
              Terms
            </Link>
            <Link href="/privacy" className="text-[#e6e8eb] font-medium">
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
            Privacy Policy
          </h1>
          <p className="mt-2 text-xs font-mono text-[#6c7480]">
            Effective Date: December 2026
          </p>
        </div>

        <div className="mt-8 space-y-8 text-sm leading-relaxed text-[#9ba3ae]">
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
