"use client";

import Link from "next/link";
import { Cpu, Terminal, ArrowLeft, RefreshCw, CheckCircle2 } from "lucide-react";
import { useState } from "react";

export default function VerificationAgentPage() {
  const [logs, setLogs] = useState([
    "[17:28:12] Ingesting request for VC ID vc:cred:valid-001...",
    "[17:28:13] Parsing visual PDF layout structure...",
    "[17:28:13] Extracting metadata canonical blocks...",
    "[17:28:14] SHA-256 hash calculated: 3a7bd3e2360a4f526c8b9...",
    "[17:28:14] Querying Hyperledger Fabric peer StanfordMSP...",
    "[17:28:15] Ledger status: COMMIT FOUND. Hash matches perfectly.",
    "[17:28:15] Verification complete. Verdict: VERIFIED."
  ]);

  return (
    <div className="flex flex-col gap-6">
      {/* Back button */}
      <div>
        <Link href="/dashboard/ai-ops" className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors cyber-console-text">
          <ArrowLeft className="w-4 h-4" />
          <span>BACK TO FLEET OVERVIEW</span>
        </Link>
      </div>

      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-wide">VERIFICATION AGENT CONSOLE</h1>
        <p className="text-xs text-gray-400 cyber-console-text">LEDGER MATCHING & METADATA VERDICT RULES</p>
      </div>

      {/* Layout Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Columns: Metrics & Details */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="cyber-panel p-5 flex flex-col gap-4">
            <h2 className="font-semibold text-sm border-b border-cyber-border pb-3 flex items-center gap-2">
              <Cpu className="w-5 h-5 text-cyber-emerald" />
              <span>AGENT PARAMETERS & STATUS</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="bg-white/5 border border-cyber-border p-3.5 rounded-lg flex flex-col gap-1">
                <span className="text-gray-400">OPERATION STATE</span>
                <span className="text-cyber-emerald font-bold font-mono">ACTIVE (IDLE)</span>
              </div>
              <div className="bg-white/5 border border-cyber-border p-3.5 rounded-lg flex flex-col gap-1">
                <span className="text-gray-400">CONFIDENCE RATING</span>
                <span className="font-bold font-mono">100.0% SYNC</span>
              </div>
              <div className="bg-white/5 border border-cyber-border p-3.5 rounded-lg flex flex-col gap-1">
                <span className="text-gray-400">AVERAGE VERIFY LATENCY</span>
                <span className="text-cyber-indigo font-bold font-mono">380 ms</span>
              </div>
            </div>
            
            <p className="text-xs text-gray-400 leading-relaxed mt-2">
              The Verification Agent scans diploma file layout data, generates canonical JSON mappings, and matches checksum parameters against ledger commitments. Discrepancies generate warning alerts.
            </p>
          </div>

          <div className="cyber-panel p-5 flex flex-col gap-4">
            <h2 className="font-semibold text-sm border-b border-cyber-border pb-3">ACTIVE AGENT CAPABILITIES</h2>
            <div className="flex flex-col gap-2.5 text-xs text-gray-300">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyber-emerald" />
                <span>Extracts visual block bounds to check overlay tampering</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyber-emerald" />
                <span>Calculates SHA-256 binary hash hashes of inputs</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyber-emerald" />
                <span>Queries Hyperledger Fabric transaction registry endpoint</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Execution Console */}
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
