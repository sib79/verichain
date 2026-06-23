"use client";

import Link from "next/link";
import { Cpu, Terminal, ArrowLeft, CheckCircle2 } from "lucide-react";
import { useState } from "react";

export default function AuditAgentPage() {
  const [logs, setLogs] = useState([
    "[19:15:30] Initiating ledger sequence reconciliation scan...",
    "[19:15:31] Checking block sequence height gaps...",
    "[19:15:31] Result: No sequence heights missing. In order.",
    "[19:20:00] Ingesting block #10472 audit markers...",
    "[19:20:01] Reconciling block hashes with DB secondary indices...",
    "[19:20:01] Sequence check: COMPLETE. 100% matched."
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
        <h1 className="text-2xl font-bold tracking-wide">AUDIT & SEQUENCE AGENT CONSOLE</h1>
        <p className="text-xs text-gray-400 cyber-console-text">MONOTONIC INTEGRITY AND LEDGER SEQUENCE GAP CHECKERS</p>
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
                <span className="text-cyber-indigo font-bold font-mono">ACTIVE (RECONCILING)</span>
              </div>
              <div className="bg-white/5 border border-cyber-border p-3.5 rounded-lg flex flex-col gap-1">
                <span className="text-gray-400">LEDGER GAIN DRIFT</span>
                <span className="font-bold font-mono text-cyber-emerald">0 ms DRIFT</span>
              </div>
              <div className="bg-white/5 border border-cyber-border p-3.5 rounded-lg flex flex-col gap-1">
                <span className="text-gray-400">BLOCK AUDITED VALUE</span>
                <span className="text-cyber-emerald font-bold font-mono">10,472 BLOCKS</span>
              </div>
            </div>
            
            <p className="text-xs text-gray-400 leading-relaxed mt-2">
              The Audit Agent guarantees ledger synchronization and flags database drift. It audits sequence heights, verifying that block sequence steps do not contain anomalies or jumps.
            </p>
          </div>

          <div className="cyber-panel p-5 flex flex-col gap-4">
            <h2 className="font-semibold text-sm border-b border-cyber-border pb-3">ACTIVE AGENT CAPABILITIES</h2>
            <div className="flex flex-col gap-2.5 text-xs text-gray-300">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyber-emerald" />
                <span>Validates continuous sequence increments on block headers</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyber-emerald" />
                <span>Compares database records to ledger commitments</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyber-emerald" />
                <span>Flags missing index gaps in secondary registry data stores</span>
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
