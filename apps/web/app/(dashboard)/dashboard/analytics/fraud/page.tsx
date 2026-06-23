"use client";

import Link from "next/link";
import { ArrowLeft, ShieldAlert, Activity } from "lucide-react";

export default function FraudAnalyticsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/dashboard/analytics" className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors cyber-console-text">
          <ArrowLeft className="w-4 h-4" />
          <span>BACK TO ANALYTICS OVERVIEW</span>
        </Link>
      </div>

      <div>
        <h1 className="text-2xl font-bold tracking-wide">FRAUD TREND REPORTS</h1>
        <p className="text-xs text-gray-400 cyber-console-text">COGNITIVE MALICIOUS INTRUSION PATTERNS AND THREAT DETECTIONS</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Fraud statistics */}
        <div className="cyber-panel p-5 flex flex-col gap-4">
          <h2 className="font-semibold text-sm border-b border-cyber-border pb-3 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-cyber-crimson" />
            <span>MALICIOUS PATTERN IDENTIFICATIONS</span>
          </h2>
          <div className="flex flex-col gap-3 text-xs">
            <div className="flex justify-between">
              <span className="text-gray-400">Total Tamper Warnings (Last 30d):</span>
              <span className="font-mono text-cyber-crimson font-bold">12 WARNINGS</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Metadata Forgeries Blocked:</span>
              <span className="font-mono text-cyber-emerald font-bold">8 BLOCKED</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Accrued Fraud Risk Rating:</span>
              <span className="font-mono text-cyber-amber font-bold">LOW-MEDIUM</span>
            </div>
          </div>
        </div>

        {/* Attack vectors */}
        <div className="cyber-panel p-5 flex flex-col gap-4">
          <h2 className="font-semibold text-sm border-b border-cyber-border pb-3 flex items-center gap-2">
            <Activity className="w-5 h-5 text-cyber-indigo" />
            <span>PRIMARY ATTACK VECTOR SPLITS</span>
          </h2>
          <div className="flex flex-col gap-3 text-xs">
            <div className="flex justify-between items-center bg-white/5 p-2.5 rounded-lg">
              <span>PDF Byte Modification (GPA shifting)</span>
              <span className="text-cyber-crimson font-mono font-bold">58% of events</span>
            </div>
            <div className="flex justify-between items-center bg-white/5 p-2.5 rounded-lg">
              <span>Accreditation Phishing Domains</span>
              <span className="text-cyber-amber font-mono font-bold">42% of events</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
