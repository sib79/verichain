import { Award, Eye, FileSearch, ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";

export default function FeaturesPage() {
  const features = [
    {
      title: "3D Ledger Trust Graph",
      desc: "Visualize transaction linkages, issuing peers, and academic audit trails inside an interactive WebGL canvas environment.",
      icon: Eye,
      color: "text-cyber-indigo"
    },
    {
      title: "PDF Layout Forensics",
      desc: "Drag diplomas into our dropzone to screen metadata segments, XMP headers, and verify hashes against committed Fabric records.",
      icon: FileSearch,
      color: "text-cyber-emerald"
    },
    {
      title: "LangGraph Agent Swarms",
      desc: "Cognitive agent nodes execute automated integrity verification checks, spot issuance frequency velocity jumps, and generate reports.",
      icon: Sparkles,
      color: "text-cyber-indigo"
    }
  ];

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
      <main className="flex-1 max-w-4xl mx-auto px-6 py-16 relative z-10 flex flex-col gap-10">
        <div>
          <h1 className="text-3xl font-bold tracking-wide">PLATFORM FEATURES</h1>
          <p className="text-xs text-gray-400 cyber-console-text">CAPABILITIES & SECURITY VERIFICATIONS</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <div key={i} className="cyber-panel p-6 flex flex-col gap-4">
                <div className="p-3 bg-white/5 rounded-lg w-fit">
                  <Icon className={`w-6 h-6 ${f.color}`} />
                </div>
                <div className="flex flex-col gap-1.5 text-xs">
                  <h3 className="font-bold text-sm text-white">{f.title}</h3>
                  <p className="text-gray-400 leading-relaxed">{f.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-cyber-border py-6 text-center text-[10px] text-gray-500 cyber-console-text bg-[#03040c]">
        VERICHAIN AI PLATFORM © 2026. ALL RIGHTS RESERVED.
      </footer>
    </div>
  );
}
