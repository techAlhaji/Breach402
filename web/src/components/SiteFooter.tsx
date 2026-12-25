import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-[rgba(242,239,233,0.08)] bg-[#0b0b0c] mt-12">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-mono text-[11px] text-[#66635d]">
        <div>
          Breach402 operates on Stellar Testnet using experimental MPP payment channels. No real
          funds are custodied.
        </div>
        <div className="flex items-center gap-5 shrink-0">
          <Link href="/" className="hover:text-[#f2efe9] transition-colors">
            Arena
          </Link>
          <Link href="/terms" className="hover:text-[#f2efe9] transition-colors">
            Terms of Service
          </Link>
          <Link href="/privacy" className="hover:text-[#f2efe9] transition-colors">
            Privacy Policy
          </Link>
        </div>
      </div>
    </footer>
  );
}
