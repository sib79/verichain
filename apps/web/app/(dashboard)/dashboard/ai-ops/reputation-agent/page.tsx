"use client";

import Link from "next/link";
import { Cpu, Terminal, ArrowLeft, CheckCircle2 } from "lucide-react";
import { useState } from "react";

export default function ReputationAgentPage() {
  const [logs, setLogs] = useState([
    "[21:30:00] Initializing consensus reputation monitoring...",
    "[21:30:01] Fetching MSP signatures validation rates...",
    "[21:30:02] MITMSP node score: 1.0 (Excellent trust index)",
    "[21:30:02] StanfordMSP node score: 0.98 (Excellent trust index)",
    "[21:30:03] Audit complete. Node trust indices stable."
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/dashboard/ai-ops" className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors cyber-console-text">
          <ArrowLeft className="w-4 h-4" />
          <span>BACK TO FLEET OVERVIEW</span>
        </Link>
      </div>

      <div>
        <h1 className="text-2xl font-bold tracking-wide">REPUTATION & CONSENSUS AGENT CONSOLE</h1>
        <p className="text-xs text-gray-400 cyber-console-text">MONITOR PEER NODE TRUST RATINGS AND METADATA SIGNATURES</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="cyber-panel p-5 flex flex-col gap-4">
            <h2 className="font-semibold text-sm border-b border-cyber-border pb-3 flex items-center gap-2">
              <Cpu className="w-5 h-5 text-cyber-indigo" />
              <span>AGENT PARAMETERS & STATUS</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="bg-white/5 border border-cyber-border p-3.5 rounded-lg flex flex-col gap-1">
                <span className="text-gray-400">OPERATION STATE</span>
                <span className="text-cyber-emerald font-bold font-mono">ACTIVE (MONITORING)</span>
              </div>
              <div className="bg-white/5 border border-cyber-border p-3.5 rounded-lg flex flex-col gap-1">
                <span className="text-gray-400">MITMSP TRUST SCORE</span>
                <span className="font-bold font-mono text-cyber-emerald">1.0 / 1.0</span>
              </div>
              <div className="bg-white/5 border border-cyber-border p-3.5 rounded-lg flex flex-col gap-1">
                <span className="text-gray-400">STANFORDMSP SCORE</span>
                <span className="text-cyber-emerald font-bold font-mono">0.98 / 1.0</span>
              </div>
            </div>
            
            <p className="text-xs text-gray-400 leading-relaxed mt-2">
              The Reputation Agent evaluates participating MSP peers based on contract endorsement success, valid signatures metrics, and signature latency scores.
            </p>
          </div>

          <div className="cyber-panel p-5 flex flex-col gap-4">
            <h2 className="font-semibold text-sm border-b border-cyber-border pb-3">ACTIVE AGENT CAPABILITIES</h2>
            <div className="flex flex-col gap-2.5 text-xs text-gray-300">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyber-emerald" />
                <span>Tracks signature verification failure ratios across peers</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyber-emerald" />
                <span>Audits block endorsement latency timings</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyber-emerald" />
                <span>Re-weights peer confidence nodes inside verification formulas</span>
              </div>
            </div>
          </div>
        </div>

        <div className="cyber-panel p-5 flex flex-col gap-4 h-[400px]">
          <h2 className="font-semibold text-sm border-b border-cyber-border pb-3 flex items-center gap-2">
            <Terminal className="w-5 h-5 text-cyber-indigo" />
            <span>TRACE EXECUTION CONSOLE</span>
          </h2>

          <div className="flex-1 bg-black/80 border border-cyber-border p-4 rounded-lg font-mono text-[10px] text-cyber-emerald overflow-y-auto flex flex-col gap-1.5 shadow-inner">
            {logs.map((log, idx) => (
              <div key={idx}>{log}</div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
