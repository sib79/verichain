import Link from "next/link";
import { Award, ShieldCheck, ArrowLeft, Eye } from "lucide-react";

export default function WalletCredentialsPage() {
  const credentials = [
    { id: "vc:cred:valid-001", degree: "B.S. in Computer Science", institution: "MITMSP", status: "VERIFIED", date: "2026-05-30" }
  ];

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
      <main className="flex-1 max-w-2xl mx-auto px-6 py-16 relative z-10 w-full flex flex-col gap-8">
        <div>
          <h1 className="text-2xl font-bold tracking-wide">DIGITAL ACADEMIC CREDENTIALS</h1>
          <p className="text-xs text-gray-400 cyber-console-text">YOUR ON-CHAIN VERIFIED DEGREES AND SECURE TOKENS</p>
        </div>

        <div className="flex flex-col gap-4 text-xs">
          {credentials.map((c) => (
            <div key={c.id} className="cyber-panel p-5 flex items-center justify-between">
              <div className="flex flex-col gap-1.5">
                <span className="text-[10px] text-cyber-indigo font-mono font-bold">{c.id}</span>
                <span className="text-sm font-bold text-white">{c.degree}</span>
                <span className="text-gray-400">Authority: {c.institution} | Issued: {c.date}</span>
              </div>
              
              <div className="flex items-center gap-3">
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold border bg-cyber-emerald/10 text-cyber-emerald border-cyber-emerald/30">
                  {c.status}
                </span>
                <Link href={`/verify/${c.id}`} className="p-2 bg-white/5 border border-cyber-border rounded-lg hover:text-cyber-indigo transition-colors">
                  <Eye className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-cyber-border py-6 text-center text-[10px] text-gray-500 cyber-console-text bg-[#03040c]">
        VERICHAIN AI CERTIFICATION REGISTRY. POWERED BY FABRIC PEER TRUSTS.
      </footer>
    </div>
  );
}
