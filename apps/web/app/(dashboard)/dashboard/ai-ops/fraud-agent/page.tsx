"use client";

import Link from "next/link";
import { Cpu, Terminal, ArrowLeft, CheckCircle2, ShieldAlert } from "lucide-react";
import { useState } from "react";

export default function FraudAgentPage() {
  const [logs, setLogs] = useState([
    "[18:02:11] Monitoring ingestion channel 'issuance_stream'...",
    "[18:05:30] Running bloom filter checking on active degree IDs...",
    "[18:05:31] Duplicate check passed. No collisions registered.",
    "[18:10:00] Ingesting credential vc:cred:stanford-409...",
    "[18:10:02] COLLISION DETECTED. Stanford ID requested twice from US and DE IPs.",
    "[18:10:03] WARNING: Triggering high-priority threat signal flag TR-9821."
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
        <h1 className="text-2xl font-bold tracking-wide">FRAUD DETECTION AGENT CONSOLE</h1>
        <p className="text-xs text-gray-400 cyber-console-text">VELOCITY THREATS & DUPLICATE BLOCK SCANNING</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="cyber-panel p-5 flex flex-col gap-4">
            <h2 className="font-semibold text-sm border-b border-cyber-border pb-3 flex items-center gap-2">
              <Cpu className="w-5 h-5 text-cyber-crimson" />
              <span>AGENT PARAMETERS & STATUS</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="bg-white/5 border border-cyber-border p-3.5 rounded-lg flex flex-col gap-1">
                <span className="text-gray-400">OPERATION STATE</span>
                <span className="text-cyber-crimson font-bold font-mono">ACTIVE (SCANNING)</span>
              </div>
              <div className="bg-white/5 border border-cyber-border p-3.5 rounded-lg flex flex-col gap-1">
                <span className="text-gray-400">THREAT ALERTS INGESTED</span>
                <span className="font-bold font-mono text-cyber-crimson">4 ACTIVE</span>
              </div>
              <div className="bg-white/5 border border-cyber-border p-3.5 rounded-lg flex flex-col gap-1">
                <span className="text-gray-400">SCAN VELOCITY SPEED</span>
                <span className="text-cyber-indigo font-bold font-mono">82 ops/sec</span>
              </div>
            </div>
            
            <p className="text-xs text-gray-400 leading-relaxed mt-2">
              The Fraud Agent evaluates anomalies, duplicates, fake domain credentials, and identity forgery. Integrates bloom filters and velocity counters to detect multi-region usage spikes.
            </p>
          </div>

          <div className="cyber-panel p-5 flex flex-col gap-4">
            <h2 className="font-semibold text-sm border-b border-cyber-border pb-3">ACTIVE AGENT CAPABILITIES</h2>
            <div className="flex flex-col gap-2.5 text-xs text-gray-300">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyber-emerald" />
                <span>Tracks geographical location of checking IPs</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyber-emerald" />
                <span>Runs reputation lookup on issuing domains</span>
              </div>
              <div className="flex items-center gap-2 text-cyber-crimson font-bold">
                <ShieldAlert className="w-4 h-4 text-cyber-crimson" />
                <span>Automatically flags duplicate IDs and triggers rate-limiting</span>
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
