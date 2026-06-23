"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Award, ArrowLeft, Loader2 } from "lucide-react";

export default function WalletQrPage() {
  const [qrUrl, setQrUrl] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      // Dynamic verification link based on the host
      setQrUrl(`${window.location.origin}/verify/vc:cred:valid-001`);
    }
  }, []);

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
      <main className="flex-1 max-w-md mx-auto px-6 py-16 relative z-10 w-full flex flex-col gap-8 justify-center items-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold tracking-wide">PRESENTATION QR KEY</h1>
          <p className="text-xs text-gray-400 cyber-console-text">SCAN CODE TO INSTANTLY LOAD AUTHENTICATION PROOFS</p>
        </div>

        <div className="cyber-panel p-6 flex flex-col items-center gap-5 w-full">
          <div className="w-44 h-44 bg-white p-2 rounded-lg flex items-center justify-center">
            {qrUrl ? (
              <img 
                src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(qrUrl)}`}
                alt="Presentation QR Code" 
                className="w-40 h-40"
              />
            ) : (
              <Loader2 className="w-8 h-8 text-black animate-spin" />
            )}
          </div>
          
          <div className="text-center flex flex-col gap-1 text-xs">
            <span className="text-[10px] text-gray-500 font-mono">ENCRYPTED CHALLENGE TOKENS</span>
            <p className="text-gray-400">Verifiers scanning this code will query key `vc:cred:valid-001` with your selectively disclosed properties.</p>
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
