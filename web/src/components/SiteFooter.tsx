import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-[#23282e] bg-[#0d0f11] mt-8">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#6c7480]">
        <div>
          Breach402 operates exclusively on Stellar Testnet using experimental MPP payment
          channels. No real funds are custodied or transferred.
        </div>
        <div className="flex items-center gap-5 shrink-0">
          <Link href="/" className="hover:text-[#e6e8eb] transition-colors">
            Arena
          </Link>
          <Link href="/terms" className="hover:text-[#e6e8eb] transition-colors">
            Terms of Service
          </Link>
          <Link href="/privacy" className="hover:text-[#e6e8eb] transition-colors">
            Privacy Policy
          </Link>
        </div>
      </div>
    </footer>
  );
}
