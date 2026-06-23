"use client";

import Link from "next/link";
import { ArrowLeft, Brain, Activity } from "lucide-react";

export default function AiAnalyticsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/dashboard/analytics" className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors cyber-console-text">
          <ArrowLeft className="w-4 h-4" />
          <span>BACK TO ANALYTICS OVERVIEW</span>
        </Link>
      </div>

      <div>
        <h1 className="text-2xl font-bold tracking-wide">AI DECISION PERFORMANCE</h1>
        <p className="text-xs text-gray-400 cyber-console-text">LANGGRAPH AGENT SWARMS VERDICTS EVALUATION RATINGS</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Verification confidence stats */}
        <div className="cyber-panel p-5 flex flex-col gap-4">
          <h2 className="font-semibold text-sm border-b border-cyber-border pb-3 flex items-center gap-2">
            <Brain className="w-5 h-5 text-cyber-emerald" />
            <span>MODEL ACCURACY AND DEVIATIONS</span>
          </h2>
          <div className="flex flex-col gap-3 text-xs">
            <div className="flex justify-between">
              <span className="text-gray-400">Mean Validation Accuracy:</span>
              <span className="font-mono text-cyber-emerald font-bold">99.85%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Decision Confidence Threshold:</span>
              <span className="font-mono text-cyber-indigo font-bold">&gt; 95%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Total Scanned Diplomas (Last 30d):</span>
              <span className="font-mono text-gray-300 font-bold">1,248</span>
            </div>
          </div>
        </div>

        {/* Agent metrics */}
        <div className="cyber-panel p-5 flex flex-col gap-4">
          <h2 className="font-semibold text-sm border-b border-cyber-border pb-3 flex items-center gap-2">
            <Activity className="w-5 h-5 text-cyber-indigo" />
            <span>SPECIALIST SWARMS SUCCESS RATES</span>
          </h2>
          <div className="flex flex-col gap-3 text-xs">
            <div className="flex justify-between items-center bg-white/5 p-2.5 rounded-lg">
              <span>Verification Agent</span>
              <span className="text-cyber-emerald font-mono font-bold">100.0% SUCCESS</span>
            </div>
            <div className="flex justify-between items-center bg-white/5 p-2.5 rounded-lg">
              <span>Fraud Detection Agent</span>
              <span className="text-cyber-emerald font-mono font-bold">99.7% SUCCESS</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
