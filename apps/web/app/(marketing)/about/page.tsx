import { Award, ShieldCheck, Landmark } from "lucide-react";
import Link from "next/link";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#020208] text-white flex flex-col justify-between relative font-sans">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(99,102,241,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(99,102,241,0.02)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />

      {/* Nav */}
      <nav className="flex justify-between items-center px-8 py-6 border-b border-cyber-border bg-black/40 backdrop-blur-md relative z-10">
        <Link href="/" className="flex items-center gap-2">
          <Award className="w-6 h-6 text-cyber-indigo shadow-neon animate-pulse" />
          <span className="font-bold text-sm tracking-widest cyber-console-text text-white">VERICHAIN AI</span>
        </Link>
        <Link href="/" className="text-xs hover:text-white transition-colors border border-cyber-border bg-white/5 px-3 py-1.5 rounded-lg cyber-console-text">
          BACK TO HOME
        </Link>
      </nav>

      {/* Content */}
      <main className="flex-1 max-w-3xl mx-auto px-6 py-16 relative z-10 flex flex-col gap-8">
        <div>
          <h1 className="text-3xl font-bold tracking-wide">ABOUT VERICHAIN AI</h1>
          <p className="text-xs text-gray-400 cyber-console-text">THE MISSION OF CREDENTIAL INTEGRITY</p>
        </div>

        <div className="cyber-panel p-6 flex flex-col gap-4 text-xs leading-relaxed text-gray-300">
          <p>
            VeriChain AI was established to counter the global expansion of degree fraud and credential metadata manipulation. With millions of academic credentials presented globally, employers and governments require a zero-trust validation tool capable of resolving proof legitimacy instantly.
          </p>
          <p>
            By anchoring hashed signatures on an immutable Hyperledger Fabric blockchain, VeriChain ensures that qualifications are verifiable, un-tamperable, and protected by hardware security module (HSM) signing tunnels.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="cyber-panel p-5 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-cyber-emerald">
              <Landmark className="w-5 h-5" />
              <h3 className="font-semibold text-xs text-white">Government Grade</h3>
            </div>
            <p className="text-[11px] text-gray-400 leading-relaxed">Designed in alignment with national education department registries and public service recruitment standards.</p>
          </div>

          <div className="cyber-panel p-5 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-cyber-indigo">
              <ShieldCheck className="w-5 h-5" />
              <h3 className="font-semibold text-xs text-white">Zero-Trust Philosophy</h3>
            </div>
            <p className="text-[11px] text-gray-400 leading-relaxed">No local copies of full transcripts are cached on-chain. Zero-Knowledge proof protocols protect candidate privacy.</p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-cyber-border py-6 text-center text-[10px] text-gray-500 cyber-console-text bg-[#03040c]">
        VERICHAIN AI PLATFORM © 2026. ALL RIGHTS RESERVED.
      </footer>
    </div>
  );
}
