import { Award } from "lucide-react";
import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#020208] text-white flex flex-col items-center justify-center relative font-sans p-6">
      {/* Background grids */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(99,102,241,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(99,102,241,0.02)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />

      {/* Main card box */}
      <div className="w-full max-w-md bg-cyber-panel backdrop-blur-cyber border border-cyber-border rounded-xl shadow-neon p-8 flex flex-col gap-6 relative z-10">
        
        {/* Branding header */}
        <div className="flex flex-col items-center gap-2 border-b border-cyber-border pb-5">
          <Link href="/" className="flex items-center gap-2">
            <Award className="w-6 h-6 text-cyber-indigo shadow-neon animate-pulse" />
            <span className="font-bold text-sm tracking-widest cyber-console-text text-white">VERICHAIN AI</span>
          </Link>
          <span className="text-[10px] text-gray-500 font-semibold tracking-wider cyber-console-text">IDENTITY IDENTITY PROOF GATE</span>
        </div>

        {/* Dynamic page content */}
        <div>{children}</div>

      </div>
    </div>
  );
}
