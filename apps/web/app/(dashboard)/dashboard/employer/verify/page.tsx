"use client";

import Link from "next/link";
import { ArrowLeft, ShieldCheck, Key } from "lucide-react";

export default function EmployerVerifyPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/dashboard/employer" className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors cyber-console-text">
          <ArrowLeft className="w-4 h-4" />
          <span>BACK TO EMPLOYER OVERVIEW</span>
        </Link>
      </div>

      <div>
        <h1 className="text-2xl font-bold tracking-wide">ATS & RECRUITMENT VERIFICATION</h1>
        <p className="text-xs text-gray-400 cyber-console-text">AUTOMATE QUALIFICATIONS CHECKS VIA API AND ATS INTEGRATION</p>
      </div>

      <div className="cyber-panel p-5 flex flex-col gap-4 max-w-xl">
        <h2 className="font-semibold text-sm border-b border-cyber-border pb-3 flex items-center gap-2">
          <Key className="w-5 h-5 text-cyber-indigo" />
          <span>API CONFIGURATION CREDENTIALS</span>
        </h2>

        <div className="flex flex-col gap-4 text-xs">
          <div className="flex flex-col gap-1.5">
            <span className="text-[10px] text-gray-400">CLIENT SECRET KEY</span>
            <div className="flex items-center justify-between bg-black/60 border border-cyber-border p-2.5 rounded-lg">
              <span className="font-mono text-gray-500 text-[10px]">••••••••••••••••••••••••</span>
              <Key className="w-4 h-4 text-cyber-indigo" />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-[10px] text-gray-400">API GATEWAY ENDPOINT</span>
            <div className="bg-black/60 border border-cyber-border p-2.5 rounded-lg text-cyber-indigo font-mono select-all">
              https://api.verichain.ai/v2/verify
            </div>
          </div>

          <button className="bg-cyber-indigo hover:bg-cyber-indigo/80 text-white font-semibold py-2.5 rounded-lg transition-colors mt-2">
            REGENERATE API KEYS
          </button>
        </div>
      </div>
    </div>
  );
}
