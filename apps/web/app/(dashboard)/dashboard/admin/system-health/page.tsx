"use client";

import Link from "next/link";
import { ArrowLeft, HeartPulse, Activity, Cpu, HardDrive } from "lucide-react";

export default function SystemHealthPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/dashboard/admin" className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors cyber-console-text">
          <ArrowLeft className="w-4 h-4" />
          <span>BACK TO ADMIN HUB</span>
        </Link>
      </div>

      <div>
        <h1 className="text-2xl font-bold tracking-wide">SYSTEM INTEGRITY HEALTH</h1>
        <p className="text-xs text-gray-400 cyber-console-text">REAL-TIME CONSENSUS NETWORK LATENCY AND NODE TELEMETRY</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Cpu usage */}
        <div className="cyber-panel p-5 flex flex-col gap-3">
          <div className="flex justify-between items-center border-b border-cyber-border pb-2">
            <span className="font-semibold text-xs text-white">Consensus CPU Delay</span>
            <Cpu className="w-4.5 h-4.5 text-cyber-emerald" />
          </div>
          <div className="flex flex-col gap-1 mt-2 text-xs">
            <div className="flex justify-between">
              <span className="text-gray-400">LOAD FACTOR:</span>
              <span className="font-mono text-cyber-emerald">12.4%</span>
            </div>
            <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
              <div className="bg-cyber-emerald h-full w-[12%]" />
            </div>
          </div>
        </div>

        {/* Sync state */}
        <div className="cyber-panel p-5 flex flex-col gap-3">
          <div className="flex justify-between items-center border-b border-cyber-border pb-2">
            <span className="font-semibold text-xs text-white">Block Sync State</span>
            <Activity className="w-4.5 h-4.5 text-cyber-indigo" />
          </div>
          <div className="flex flex-col gap-1 mt-2 text-xs">
            <div className="flex justify-between">
              <span className="text-gray-400">LEDGER GAIN:</span>
              <span className="font-mono text-cyber-emerald">100.0% SYNC</span>
            </div>
            <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
              <div className="bg-cyber-emerald h-full w-full" />
            </div>
          </div>
        </div>

        {/* Disk space */}
        <div className="cyber-panel p-5 flex flex-col gap-3">
          <div className="flex justify-between items-center border-b border-cyber-border pb-2">
            <span className="font-semibold text-xs text-white">Ledger Data Allocation</span>
            <HardDrive className="w-4.5 h-4.5 text-cyber-indigo" />
          </div>
          <div className="flex flex-col gap-1 mt-2 text-xs">
            <div className="flex justify-between">
              <span className="text-gray-400">CAPACITY USE:</span>
              <span className="font-mono text-gray-300">14.8 GB / 100 GB</span>
            </div>
            <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
              <div className="bg-cyber-indigo h-full w-[15%]" />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
