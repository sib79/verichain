import { Award, Cpu, Database, Network } from "lucide-react";
import Link from "next/link";

export default function TechnologyPage() {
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
          <h1 className="text-3xl font-bold tracking-wide">TECHNOLOGY STACK</h1>
          <p className="text-xs text-gray-400 cyber-console-text">LEDGER SECURITY & AI CORE INTEGRATIONS</p>
        </div>

        <div className="cyber-panel p-6 flex flex-col gap-6 text-xs text-gray-300">
          <div className="flex gap-4 items-start border-b border-cyber-border pb-4">
            <Database className="w-6 h-6 text-cyber-emerald shrink-0 mt-0.5" />
            <div className="flex flex-col gap-1">
              <span className="font-bold text-white">Hyperledger Fabric Ledger</span>
              <p className="text-[11px] text-gray-400 leading-relaxed">
                We leverage a private, permissioned Fabric network to anchor degree checksum hashes. MSP nodes enforce organization policies and maintain dynamic endorsement requirements without sacrificing network latency.
              </p>
            </div>
          </div>

          <div className="flex gap-4 items-start border-b border-cyber-border pb-4">
            <Cpu className="w-6 h-6 text-cyber-indigo shrink-0 mt-0.5" />
            <div className="flex flex-col gap-1">
              <span className="font-bold text-white">LangGraph Agent Fleet</span>
              <p className="text-[11px] text-gray-400 leading-relaxed">
                VeriChain orchestrates specialized AI agents using structured LangGraph chains. These models execute context audits, semantic RAG matching, and scan for credentials issuance frequency anomalies.
              </p>
            </div>
          </div>

          <div className="flex gap-4 items-start">
            <Network className="w-6 h-6 text-cyber-indigo shrink-0 mt-0.5" />
            <div className="flex flex-col gap-1">
              <span className="font-bold text-white">ZKP Selective Disclosure</span>
              <p className="text-[11px] text-gray-400 leading-relaxed">
                Our Student Wallet allows users to selectively disclose properties (such as Major or Date of Grad) while keeping GPAs or sensitive personal credentials hashed on secondary channels.
              </p>
            </div>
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
