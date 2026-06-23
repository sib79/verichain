"use client";

import Link from "next/link";
import { ArrowLeft, Bell, ShieldAlert } from "lucide-react";

export default function AlertsPage() {
  const alerts = [
    { code: "AL-901", msg: "Credential key reuse velocity spike", risk: "CRITICAL", node: "StanfordMSP" },
    { code: "AL-900", msg: "Visual layout PDF text overlay shifted", risk: "HIGH", node: "MITMSP" },
    { code: "AL-899", msg: "Suspicious API access rate limit reached", risk: "MEDIUM", node: "VerifyGateway" }
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/dashboard/fraud-intel" className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors cyber-console-text">
          <ArrowLeft className="w-4 h-4" />
          <span>BACK TO INTELLIGENCE OVERVIEW</span>
        </Link>
      </div>

      <div>
        <h1 className="text-2xl font-bold tracking-wide">THREAT SIGNAL ALARMS</h1>
        <p className="text-xs text-gray-400 cyber-console-text">LEDGER SECURITY SIGNALS AND CONSENSUS WARNINGS</p>
      </div>

      <div className="cyber-panel p-5 flex flex-col gap-4">
        <h2 className="font-semibold text-sm border-b border-cyber-border pb-3 flex items-center gap-2">
          <Bell className="w-5 h-5 text-cyber-crimson animate-bounce" />
          <span>UNRESOLVED ALERTS STREAM</span>
        </h2>

        <div className="flex flex-col gap-3.5 text-xs">
          {alerts.map((a, i) => (
            <div key={i} className="bg-white/[0.02] border border-cyber-border p-4 rounded-lg flex items-center justify-between">
              <div className="flex flex-col gap-1">
                <span className="font-bold text-gray-200">{a.code}: {a.msg}</span>
                <span className="text-[10px] text-gray-500 font-mono">Node Identifier: {a.node}</span>
              </div>
              <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                a.risk === "CRITICAL"
                  ? "bg-cyber-crimson/20 text-cyber-crimson border-cyber-crimson/50 animate-pulse"
                  : a.risk === "HIGH"
                  ? "bg-cyber-crimson/10 text-cyber-crimson border-cyber-crimson/30"
                  : "bg-cyber-amber/10 text-cyber-amber border-cyber-amber/30"
              }`}>
                {a.risk}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
