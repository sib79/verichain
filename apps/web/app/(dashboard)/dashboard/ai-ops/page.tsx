"use client";

import { useState, useEffect } from "react";
import { Cpu, Terminal, Shield, RefreshCw } from "lucide-react";
import Link from "next/link";

export default function AiOpsPage() {
  const [logs, setLogs] = useState<string[]>([
    "[SYSTEM] LangGraph multi-agent orchestrator initialized.",
    "[SYSTEM] Listening to Event Stream 'fabric.events'...",
    "[SYSTEM] Connection to primary LLM GPT-4o established."
  ]);

  const agents = [
    { name: "Verification Agent", task: "Ledger status & hash matching", status: "IDLE", color: "border-cyber-emerald text-cyber-emerald", path: "/dashboard/ai-ops/verification-agent" },
    { name: "Fraud Agent", task: "Velocity anomalies & duplicate scan", status: "IDLE", color: "border-cyber-emerald text-cyber-emerald", path: "/dashboard/ai-ops/fraud-agent" },
    { name: "Audit Agent", task: "Monotonic logging & sequence check", status: "ACTIVE", color: "border-cyber-indigo text-cyber-indigo", path: "/dashboard/ai-ops/audit-agent" },
    { name: "Reporting Agent", task: "Aggregating KPI document records", status: "IDLE", color: "border-cyber-emerald text-cyber-emerald", path: "/dashboard/ai-ops/reporting-agent" },
    { name: "Reputation Agent", task: "Grounded semantic retrieval (RAG)", status: "IDLE", color: "border-cyber-emerald text-cyber-emerald", path: "/dashboard/ai-ops/reputation-agent" }
  ];

  // Simulate logging operations
  useEffect(() => {
    const mockLogs = [
      "[VerificationAgent] Running SHA-256 byte check for vc:cred:valid-001...",
      "[VerificationAgent] Layer-1 Hash matches Fabric Ledger commitment: MATCH.",
      "[FraudAgent] Scanning in-memory Bloom filter for vc:cred:mock-5...",
      "[FraudAgent] Spike detected for StanfordMSP: 6 issuances in 60min. (Risk: MEDIUM)",
      "[AuditAgent] Ingesting sequence #124 to collection 'audit_entries'...",
      "[AuditAgent] Running gap check: No sequence jumps identified.",
      "[NLQAgent] Parsing user query: 'Is credential vc:cred:valid-001 active?'",
      "[NLQAgent] Fetching semantic contexts from Chroma Vector Store...",
      "[NLQAgent] Running grounding validation check: Score 1.0 (Passed)."
    ];

    const interval = setInterval(() => {
      const randomLog = mockLogs[Math.floor(Math.random() * mockLogs.length)];
      const timestamp = new Date().toLocaleTimeString();
      setLogs((prev) => [...prev, `[${timestamp}] ${randomLog}`].slice(-15)); // Keep last 15 logs
    }, 2500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-wide">AI OPERATIONS CENTER</h1>
        <p className="text-xs text-gray-400 cyber-console-text">LANGGRAPH AGENT FLEET TRACE TELEMETRY</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Agent Fleet Grid */}
        <div className="cyber-panel p-5 lg:col-span-2 flex flex-col gap-5">
          <div className="border-b border-cyber-border pb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Cpu className="w-5 h-5 text-cyber-indigo" />
              <h2 className="font-semibold text-sm">LANGGRAPH SPECIALIST FLEET</h2>
            </div>
            <span className="text-[10px] cyber-console-text text-cyber-emerald bg-cyber-emerald/10 px-2 py-0.5 rounded border border-cyber-emerald/30">
              ALL SERVICES OK
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {agents.map((agent) => (
              <Link key={agent.name} href={agent.path}>
                <div className="bg-white/[0.01] border border-cyber-border p-4 rounded-xl flex items-center justify-between hover:bg-white/[0.02] transition-colors cursor-pointer">
                  <div className="flex flex-col gap-1 text-xs">
                    <span className="font-bold text-gray-200">{agent.name}</span>
                    <span className="text-gray-400 font-mono text-[10px]">{agent.task}</span>
                  </div>
                  <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-semibold tracking-wider ${agent.color}`}>
                    {agent.status === "ACTIVE" && <RefreshCw className="w-3 h-3 animate-spin" />}
                    <span>{agent.status}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Real-time Console Logs */}
        <div className="cyber-panel p-5 flex flex-col gap-4 h-[400px]">
          <div className="flex items-center gap-2 border-b border-cyber-border pb-3">
            <Terminal className="w-5 h-5 text-cyber-indigo" />
            <h2 className="font-semibold text-sm">TELEMETRY TRACE CONSOLE</h2>
          </div>

          <div className="flex-1 bg-black/80 rounded-lg p-4 font-mono text-[10px] text-cyber-emerald overflow-y-auto border border-cyber-border flex flex-col gap-2 shadow-inner">
            {logs.map((logStr, idx) => (
              <div key={idx} className="leading-relaxed">
                {logStr}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
