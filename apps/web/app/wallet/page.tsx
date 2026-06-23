"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { CredentialCard3D } from "@/components/three/CredentialCard3D";
import { ShieldCheck, Eye, EyeOff, QrCode, Home, Award, User } from "lucide-react";
import Link from "next/link";

export default function StudentWallet() {
  const [discloseGpa, setDiscloseGpa] = useState(false);
  const [discloseMajor, setDiscloseMajor] = useState(true);
  const [discloseDate, setDiscloseDate] = useState(true);
  const [showQr, setShowQr] = useState(false);

  // Generate dynamic payload based on disclosures
  const getDisclosurePayload = () => {
    return JSON.stringify({
      credentialId: "vc:cred:valid-001",
      student: "Aanya Patel",
      degree: "Bachelor of Science",
      institution: "MITMSP",
      ...(discloseMajor ? { major: "Computer Science" } : {}),
      ...(discloseGpa ? { gpa: "3.85" } : {}),
      ...(discloseDate ? { issuedAt: "2026-05-30" } : {}),
      signature: "0x3a7bd3e2360a4f526c8b9079b949f785..."
    }, null, 2);
  };

  return (
    <div className="min-h-screen bg-cyber-bg text-white relative">
      {/* Background grids */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(99,102,241,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(99,102,241,0.02)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />

      {/* Top Header */}
      <header className="flex justify-between items-center px-8 py-5 border-b border-cyber-border bg-[#03040c] relative z-10">
        <div className="flex items-center gap-4">
          <Link href="/wallet" className="flex items-center gap-2">
            <Award className="w-6 h-6 text-cyber-indigo shadow-neon animate-pulse" />
            <span className="font-bold text-sm tracking-widest cyber-console-text text-white">
              VERICHAIN WALLET
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-6 text-xs cyber-console-text text-gray-400 ml-4">
            <Link href="/wallet/credentials" className="hover:text-white transition-colors">MY DEGREES</Link>
            <Link href="/wallet/qr" className="hover:text-white transition-colors">PRESENT QR</Link>
            <Link href="/wallet/sharing" className="hover:text-white transition-colors">SHARE LINK</Link>
          </div>
        </div>

        <Link href="/dashboard" className="flex items-center gap-2 text-xs hover:text-cyber-indigo transition-colors border border-cyber-border bg-white/5 px-3 py-1.5 rounded-lg cyber-console-text">
          <Home className="w-4 h-4" />
          <span>ADMIN DASHBOARD</span>
        </Link>
      </header>

      {/* Main Container */}
      <main className="max-w-5xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
        
        {/* Left Side: 3D Card Display */}
        <div className="flex flex-col gap-6">
          <div className="cyber-panel p-6 flex flex-col gap-4 items-center justify-center min-h-[350px]">
            <span className="text-[10px] cyber-console-text text-cyber-emerald bg-cyber-emerald/10 px-2 py-0.5 rounded border border-cyber-emerald/30 self-start">
              ON-CHAIN ACTIVE
            </span>
            
            <CredentialCard3D
              student="Aanya Patel"
              degree="B.S. in Computer Science"
              date="2026-05-30"
              status="VERIFIED"
            />
            
            <span className="text-[10px] text-gray-500 font-mono italic">
              * Hover over the card to tilt in 3D space
            </span>
          </div>
        </div>

        {/* Right Side: Selective Disclosure Configuration */}
        <div className="flex flex-col gap-6">
          <div className="cyber-panel p-6 flex flex-col gap-5">
            <div className="border-b border-cyber-border pb-3 flex items-center gap-2">
              <User className="w-5 h-5 text-cyber-indigo" />
              <h2 className="font-semibold text-sm">SELECTIVE DISCLOSURE SCOPES</h2>
            </div>

            <p className="text-xs text-gray-400 leading-relaxed">
              Configure which attributes from your ledger degree verification certificate you wish to present to the checking verification gateway.
            </p>

            {/* Disclosure Settings toggles */}
            <div className="flex flex-col gap-3">
              <div className="flex justify-between items-center bg-white/[0.01] p-3 rounded-lg border border-cyber-border text-xs">
                <div className="flex flex-col gap-0.5">
                  <span className="font-semibold text-gray-200">Disclose Major Field</span>
                  <span className="text-[10px] text-gray-400 font-mono">Include &quot;Computer Science&quot; in proof payload</span>
                </div>
                <button
                  onClick={() => setDiscloseMajor(!discloseMajor)}
                  className={`w-10 h-5.5 rounded-full p-1 transition-colors ${
                    discloseMajor ? "bg-cyber-emerald" : "bg-white/10"
                  }`}
                >
                  <div className={`w-3.5 h-3.5 rounded-full bg-white transition-transform ${discloseMajor ? "translate-x-4.5" : "translate-x-0"}`} />
                </button>
              </div>

              <div className="flex justify-between items-center bg-white/[0.01] p-3 rounded-lg border border-cyber-border text-xs">
                <div className="flex flex-col gap-0.5">
                  <span className="font-semibold text-gray-200">Disclose Cumulative GPA</span>
                  <span className="text-[10px] text-gray-400 font-mono">Include &quot;3.85 GPA&quot; in proof payload</span>
                </div>
                <button
                  onClick={() => setDiscloseGpa(!discloseGpa)}
                  className={`w-10 h-5.5 rounded-full p-1 transition-colors ${
                    discloseGpa ? "bg-cyber-emerald" : "bg-white/10"
                  }`}
                >
                  <div className={`w-3.5 h-3.5 rounded-full bg-white transition-transform ${discloseGpa ? "translate-x-4.5" : "translate-x-0"}`} />
                </button>
              </div>

              <div className="flex justify-between items-center bg-white/[0.01] p-3 rounded-lg border border-cyber-border text-xs">
                <div className="flex flex-col gap-0.5">
                  <span className="font-semibold text-gray-200">Disclose Issuance Date</span>
                  <span className="text-[10px] text-gray-400 font-mono">Include &quot;2026-05-30&quot; in proof payload</span>
                </div>
                <button
                  onClick={() => setDiscloseDate(!discloseDate)}
                  className={`w-10 h-5.5 rounded-full p-1 transition-colors ${
                    discloseDate ? "bg-cyber-emerald" : "bg-white/10"
                  }`}
                >
                  <div className={`w-3.5 h-3.5 rounded-full bg-white transition-transform ${discloseDate ? "translate-x-4.5" : "translate-x-0"}`} />
                </button>
              </div>
            </div>

            {/* Share / Generate proof QR */}
            <div className="flex flex-col gap-4 mt-2 border-t border-cyber-border pt-4">
              <button
                onClick={() => setShowQr(!showQr)}
                className="bg-cyber-indigo hover:bg-cyber-indigo/80 text-white font-semibold py-3 rounded-lg text-xs transition-colors flex items-center justify-center gap-2 shadow-neon"
              >
                <QrCode className="w-4 h-4" />
                <span>GENERATE SIGNED DISCLOSURE PROOF</span>
              </button>

              {showQr && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center gap-4 bg-white/5 border border-cyber-border p-4 rounded-xl"
                >
                  {/* Real Dynamic QR Code box */}
                  <div className="w-36 h-36 bg-white p-2 rounded-lg flex items-center justify-center">
                    <img 
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=130x130&data=${encodeURIComponent(getDisclosurePayload())}`}
                      alt="Disclosed Payload QR Code" 
                      className="w-32 h-32"
                    />
                  </div>
                  <div className="w-full flex flex-col gap-1">
                    <span className="text-[10px] text-gray-400 font-mono text-center">SIGNED CRYPTOGRAPHIC PAYLOAD</span>
                    <pre className="bg-black/60 border border-cyber-border p-3 rounded-lg text-[9px] text-cyber-emerald font-mono overflow-x-auto leading-tight">
                      {getDisclosurePayload()}
                    </pre>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </div>

      </main>
    </div>
  );
}
