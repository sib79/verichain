import { Award, Mail, MessageSquare } from "lucide-react";
import Link from "next/link";

export default function ContactPage() {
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
      <main className="flex-1 max-w-xl mx-auto px-6 py-16 relative z-10 flex flex-col gap-8 justify-center">
        <div>
          <h1 className="text-3xl font-bold tracking-wide">PARTNERSHIP INQUIRIES</h1>
          <p className="text-xs text-gray-400 cyber-console-text">CONNECT REGISTRAR OR GOVERNMENT CLIENTS</p>
        </div>

        <div className="cyber-panel p-6 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5 text-xs">
            <label className="text-gray-400 font-semibold">EMAIL ADDRESS</label>
            <div className="flex items-center gap-2 bg-white/5 border border-cyber-border px-3.5 py-2.5 rounded-lg font-mono">
              <Mail className="w-4 h-4 text-cyber-indigo" />
              <span>partnerships@verichain.ai</span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5 text-xs">
            <label className="text-gray-400 font-semibold">GENERAL INFO SUPPORT</label>
            <div className="flex items-center gap-2 bg-white/5 border border-cyber-border px-3.5 py-2.5 rounded-lg font-mono">
              <MessageSquare className="w-4 h-4 text-cyber-emerald" />
              <span>info@verichain.ai</span>
            </div>
          </div>

          <button className="bg-cyber-indigo hover:bg-cyber-indigo/80 text-white font-semibold py-3 rounded-lg text-xs transition-colors mt-2">
            SUBMIT GENERAL INQUIRY
          </button>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-cyber-border py-6 text-center text-[10px] text-gray-500 cyber-console-text bg-[#03040c]">
        VERICHAIN AI PLATFORM © 2026. ALL RIGHTS RESERVED.
      </footer>
    </div>
  );
}
