import Link from "next/link";
import { Award, ArrowLeft, Share2, Clipboard } from "lucide-react";

export default function WalletSharingPage() {
  const shareLink = "https://verichain.ai/verify/vc:cred:valid-001?disclose=major,date";

  return (
    <div className="min-h-screen bg-[#020208] text-white flex flex-col justify-between relative font-sans">
      <div className="absolute inset-0 bg-[radial-gradient(rgba(99,102,241,0.015)_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />

      {/* Nav */}
      <header className="flex justify-between items-center px-8 py-5 border-b border-cyber-border bg-[#03040c] z-10">
        <Link href="/wallet" className="flex items-center gap-2">
          <Award className="w-6 h-6 text-cyber-indigo shadow-neon animate-pulse" />
          <span className="font-bold text-sm tracking-widest cyber-console-text text-white">VERICHAIN WALLET</span>
        </Link>
        <Link href="/wallet" className="flex items-center gap-1.5 text-xs hover:text-white transition-colors border border-cyber-border bg-white/5 px-3 py-1.5 rounded-lg cyber-console-text">
          <ArrowLeft className="w-4 h-4" />
          <span>BACK TO WALLET HUB</span>
        </Link>
      </header>

      {/* Content */}
      <main className="flex-1 max-w-lg mx-auto px-6 py-16 relative z-10 w-full flex flex-col gap-8 justify-center">
        <div>
          <h1 className="text-2xl font-bold tracking-wide">SECURE PRESENTATION SHARING</h1>
          <p className="text-xs text-gray-400 cyber-console-text">GENERATE TEMPORARY VERIFICATION LINKS FOR THIRD-PARTY CHECKS</p>
        </div>

        <div className="cyber-panel p-6 flex flex-col gap-5 w-full text-xs">
          <p className="text-gray-400 leading-relaxed">
            Generating a share link creates a dynamic verification URL pre-configured with your selective disclosures. Verifiers will view only the attributes you approved.
          </p>

          <div className="flex flex-col gap-2">
            <span className="text-[10px] text-gray-500 font-semibold">PRE-AUTHORED PRESENTATION LINK</span>
            <div className="flex items-center justify-between bg-black/60 border border-cyber-border p-3 rounded-lg font-mono">
              <span className="text-[10px] text-cyber-indigo break-all select-all">{shareLink}</span>
              <button className="text-[10px] border border-cyber-indigo/35 text-cyber-indigo px-3 py-1 rounded bg-cyber-indigo/10 hover:bg-cyber-indigo hover:text-white transition-colors flex items-center gap-1.5 ml-2">
                <Clipboard className="w-3.5 h-3.5" />
                <span>COPY</span>
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-cyber-border py-6 text-center text-[10px] text-gray-500 cyber-console-text bg-[#03040c]">
        VERICHAIN AI CERTIFICATION REGISTRY. POWERED BY FABRIC PEER TRUSTS.
      </footer>
    </div>
  );
}
