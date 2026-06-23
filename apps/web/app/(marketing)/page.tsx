import { Award, ShieldCheck, Cpu, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#020208] text-white flex flex-col justify-between relative font-sans overflow-hidden">
      {/* Dynamic graphic backgrounds */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(99,102,241,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(99,102,241,0.02)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-cyber-indigo/5 rounded-full blur-[140px] pointer-events-none" />

      {/* Nav */}
      <nav className="flex justify-between items-center px-8 py-6 border-b border-cyber-border bg-black/40 backdrop-blur-md relative z-10">
        <div className="flex items-center gap-2">
          <Award className="w-6 h-6 text-cyber-indigo shadow-neon animate-pulse" />
          <span className="font-bold text-sm tracking-widest cyber-console-text text-white">
            VERICHAIN AI
          </span>
        </div>
        
        <div className="hidden md:flex items-center gap-8 text-xs cyber-console-text text-gray-400">
          <Link href="/about" className="hover:text-white transition-colors">ABOUT</Link>
          <Link href="/features" className="hover:text-white transition-colors">FEATURES</Link>
          <Link href="/technology" className="hover:text-white transition-colors">TECHNOLOGY</Link>
          <Link href="/contact" className="hover:text-white transition-colors">PARTNERSHIPS</Link>
        </div>

        <div className="flex items-center gap-4">
          <Link href="/login" className="text-xs hover:text-white transition-colors border border-cyber-border bg-white/5 px-4 py-2 rounded-lg cyber-console-text">
            PORTAL SIGN IN
          </Link>
        </div>
      </nav>

      {/* Hero Body */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-6 py-16 relative z-10 max-w-4xl mx-auto">
        <div className="flex flex-col items-center gap-6">
          
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-cyber-indigo/30 bg-cyber-indigo/10 text-cyber-indigo text-[10px] cyber-console-text font-bold tracking-widest uppercase animate-pulse">
            <Cpu className="w-3.5 h-3.5" />
            ENTERPRISE DECREE INTEGRITY NETWORK
          </div>

          {/* Heading */}
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-white leading-tight font-sans">
            AI-Powered Academic <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyber-indigo via-indigo-400 to-cyber-emerald">
              Credential Trust Engine
            </span>
          </h1>

          {/* Subheading */}
          <p className="max-w-2xl text-sm md:text-base text-gray-400 leading-relaxed">
            VeriChain AI anchors academic accomplishments directly to Hyperledger Fabric ledgers, backed by LangGraph multi-agent cognitive screening and forensic PDF tampering detection. Built for governments, verification agencies, and universities worldwide.
          </p>

          {/* Call to actions */}
          <div className="flex flex-col sm:flex-row gap-4 mt-4 w-full justify-center">
            <Link 
              href="/login" 
              className="bg-cyber-indigo hover:bg-cyber-indigo/80 text-white font-semibold px-8 py-3.5 rounded-lg text-xs transition-colors flex items-center justify-center gap-2 shadow-neon"
            >
              <span>ACCESS CENTRAL CONSOLE</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            
            <Link 
              href="/wallet" 
              className="bg-white/5 hover:bg-white/10 text-white border border-cyber-border font-semibold px-8 py-3.5 rounded-lg text-xs transition-colors flex items-center justify-center gap-2"
            >
              <span>STUDENT CREDENTIAL WALLET</span>
              <ShieldCheck className="w-4 h-4 text-cyber-emerald" />
            </Link>
          </div>
        </div>

        {/* Feature quick showcase panels */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-16 w-full text-left">
          <div className="cyber-panel p-5 flex flex-col gap-2">
            <span className="text-xs font-bold text-cyber-emerald cyber-console-text">01 / FORENSIC SCREENING</span>
            <p className="text-[11px] text-gray-400 leading-relaxed">Instantly checks diploma PDFs for byte modification and layout adjustments.</p>
          </div>
          <div className="cyber-panel p-5 flex flex-col gap-2">
            <span className="text-xs font-bold text-cyber-indigo cyber-console-text">02 / ON-CHAIN ANCHORS</span>
            <p className="text-[11px] text-gray-400 leading-relaxed">Qualifications committed to Hyperledger Fabric ledgers with HSM security signatures.</p>
          </div>
          <div className="cyber-panel p-5 flex flex-col gap-2">
            <span className="text-xs font-bold text-cyber-indigo cyber-console-text">03 / MULTI-AGENT SWARM</span>
            <p className="text-[11px] text-gray-400 leading-relaxed">LangGraph agent swarms verify credentials, identify velocity spikes, and audit records.</p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-cyber-border py-6 text-center text-[10px] text-gray-500 cyber-console-text bg-[#03040c] relative z-10">
        VERICHAIN AI PLATFORM © 2026. ALL RIGHTS RESERVED. SECURED BY FABRIC CONSENSUS.
      </footer>
    </div>
  );
}
