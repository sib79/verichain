"use client";

import Link from "next/link";
import { ArrowLeft, Database, Activity } from "lucide-react";

export default function BlockchainAnalyticsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/dashboard/analytics" className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors cyber-console-text">
          <ArrowLeft className="w-4 h-4" />
          <span>BACK TO ANALYTICS OVERVIEW</span>
        </Link>
      </div>

      <div>
        <h1 className="text-2xl font-bold tracking-wide">BLOCKCHAIN LEDGER PERFORMANCE</h1>
        <p className="text-xs text-gray-400 cyber-console-text">LEDGER THROUGHPUT DELAYS AND TRANSACTION CONFIRMATION TIMINGS</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Telemetry log */}
        <div className="cyber-panel p-5 flex flex-col gap-4">
          <h2 className="font-semibold text-sm border-b border-cyber-border pb-3 flex items-center gap-2">
            <Activity className="w-5 h-5 text-cyber-indigo" />
            <span>TRANSACTIONS VELOCITY SUMMARY</span>
          </h2>
          <div className="flex flex-col gap-3 text-xs">
            <div className="flex justify-between">
              <span className="text-gray-400">TPS (Transactions Per Second):</span>
              <span className="font-mono text-cyber-emerald font-bold">147.2 TPS</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Average Block Confirmation Delay:</span>
              <span className="font-mono text-cyber-indigo font-bold">350 ms</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Total Validations Committed:</span>
              <span className="font-mono text-gray-300 font-bold">14,802</span>
            </div>
          </div>
        </div>

        {/* Ledger nodes logs */}
        <div className="cyber-panel p-5 flex flex-col gap-4">
          <h2 className="font-semibold text-sm border-b border-cyber-border pb-3 flex items-center gap-2">
            <Database className="w-5 h-5 text-cyber-indigo" />
            <span>MSP NODE LATENCY STATISTICS</span>
          </h2>
          <div className="flex flex-col gap-3 text-xs">
            <div className="flex justify-between items-center bg-white/5 p-2 rounded-lg">
              <span className="font-mono">MITMSP (Boston peer)</span>
              <span className="text-cyber-emerald font-mono font-bold">12 ms</span>
            </div>
            <div className="flex justify-between items-center bg-white/5 p-2 rounded-lg">
              <span className="font-mono">StanfordMSP (SF peer)</span>
              <span className="text-cyber-emerald font-mono font-bold">25 ms</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
