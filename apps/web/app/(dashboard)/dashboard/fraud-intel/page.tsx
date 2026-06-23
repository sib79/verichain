"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { AlertOctagon, ShieldAlert, Globe, FileText, ChevronRight, CheckCircle2, Shield } from "lucide-react";
import Link from "next/link";

interface ThreatSignal {
  id: string;
  type: string;
  source: string;
  risk: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  timestamp: string;
  description: string;
}

export default function FraudIntelPage() {
  const [selectedThreat, setSelectedThreat] = useState<ThreatSignal | null>({
    id: "TR-9821",
    type: "Duplicate Degree ID Collision",
    source: "StanfordMSP (San Francisco node)",
    risk: "CRITICAL",
    timestamp: "2026-06-20T22:15:33Z",
    description: "The degree ID 'vc:cred:stanford-409' was presented for verification twice within 15 seconds from two distinct geographic IPs: 104.22.4.9 (New York, US) and 185.190.140.2 (Frankfurt, DE). This indicates a shared or duplicated credential key."
  });

  const threatSignals: ThreatSignal[] = [
    {
      id: "TR-9821",
      type: "Duplicate Degree ID Collision",
      source: "StanfordMSP (San Francisco node)",
      risk: "CRITICAL",
      timestamp: "2026-06-20T22:15:33Z",
      description: "The degree ID 'vc:cred:stanford-409' was presented for verification twice within 15 seconds from two distinct geographic IPs: 104.22.4.9 (New York, US) and 185.190.140.2 (Frankfurt, DE). This indicates a shared or duplicated credential key."
    },
    {
      id: "TR-9705",
      type: "Metadata Tampering (GPA Shift)",
      source: "MITMSP (Boston node)",
      risk: "HIGH",
      timestamp: "2026-06-20T21:44:12Z",
      description: "The visual PDF GPA element ('4.00') does not align with the ledger-committed hash ('3.45'). Cryptographic checksum mismatch detected in metadata segment."
    },
    {
      id: "TR-9654",
      type: "Fake University Domain Match",
      source: "VerifyPortal (London gateway)",
      risk: "MEDIUM",
      timestamp: "2026-06-20T19:30:00Z",
      description: "Issuer claimed authority 'Oxbridge International Institute' corresponds to a known fraudulent domain in the AI-Ops threat library."
    },
    {
      id: "TR-9520",
      type: "Unauthorized Issuance Attempt",
      source: "Endpoint MSP (Tokyo gateway)",
      risk: "HIGH",
      timestamp: "2026-06-20T18:10:44Z",
      description: "Non-approved identity tried to execute `issueCredential` contract function. Command rejected on consensus layer."
    }
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-wide">FRAUD INTELLIGENCE PORTAL</h1>
          <p className="text-xs text-gray-400 cyber-console-text">COGNITIVE THREAT ANALYSIS & RISK DEVIATIONS</p>
        </div>

        {/* Sub-navigation links */}
        <div className="flex flex-wrap gap-2 text-xs cyber-console-text text-gray-400">
          <Link href="/dashboard/fraud-intel/investigations" className="hover:text-white transition-colors border border-cyber-border bg-white/5 px-3 py-1.5 rounded-lg">INVESTIGATION CASES</Link>
          <Link href="/dashboard/fraud-intel/alerts" className="hover:text-white transition-colors border border-cyber-border bg-white/5 px-3 py-1.5 rounded-lg">THREAT ALERTER</Link>
          <Link href="/dashboard/fraud-intel/risk-engine" className="hover:text-white transition-colors border border-cyber-border bg-white/5 px-3 py-1.5 rounded-lg">RISK CALCULATOR</Link>
        </div>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Columns: Map Visualizer & Signals List */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          
          {/* Risk Heat Map simulation */}
          <div className="cyber-panel p-5 flex flex-col gap-4">
            <div className="border-b border-cyber-border pb-3 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-cyber-indigo" />
                <h2 className="font-semibold text-sm">GLOBAL REAL-TIME ANOMALY HEATMAP</h2>
              </div>
              <span className="text-[10px] text-gray-400 cyber-console-text animate-pulse">LIVE ACTIVITY MONITOR</span>
            </div>
            
            <div className="relative h-[250px] bg-black/60 rounded-xl border border-cyber-border overflow-hidden flex items-center justify-center">
              {/* Futuristic Grid Map Art overlay */}
              <div className="absolute inset-0 bg-[radial-gradient(rgba(99,102,241,0.15)_1.5px,transparent_1.5px)] bg-[size:24px_24px] pointer-events-none" />
              
              {/* Simulated Map Outline with Nodes */}
              <svg className="w-full h-full text-cyber-indigo/25 opacity-70" viewBox="0 0 800 250" fill="none">
                {/* Visual lines connecting threat nodes */}
                <path d="M 200 120 L 450 80 M 450 80 L 600 160 M 600 160 L 200 120" stroke="currentColor" strokeWidth="1" strokeDasharray="5,5" className="animate-pulse" />
                
                {/* North America */}
                <path d="M50 50 Q70 60 100 50 T150 70 T180 60 T220 80" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                {/* Europe */}
                <path d="M380 40 Q410 50 450 40 T480 60 T510 50" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                {/* Asia */}
                <path d="M530 50 Q580 40 650 60 T700 80 T750 70" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>

              {/* Glowing threat points */}
              {/* Point 1: SF (North America) */}
              <div className="absolute top-[120px] left-[200px] flex items-center justify-center">
                <span className="absolute inline-flex h-6 w-6 rounded-full bg-cyber-crimson opacity-75 animate-ping" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-cyber-crimson shadow-crimson" />
                <div className="absolute top-4 left-4 bg-black/80 border border-cyber-crimson px-1.5 py-0.5 rounded text-[8px] cyber-console-text text-white">TR-9821</div>
              </div>

              {/* Point 2: Boston */}
              <div className="absolute top-[90px] left-[270px] flex items-center justify-center">
                <span className="absolute inline-flex h-4 w-4 rounded-full bg-cyber-amber opacity-75 animate-pulse" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-cyber-amber shadow-amber" />
              </div>

              {/* Point 3: Frankfurt */}
              <div className="absolute top-[80px] left-[450px] flex items-center justify-center">
                <span className="absolute inline-flex h-6 w-6 rounded-full bg-cyber-crimson opacity-75 animate-ping" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-cyber-crimson shadow-crimson" />
              </div>

              {/* Point 4: London */}
              <div className="absolute top-[75px] left-[410px] flex items-center justify-center">
                <span className="absolute inline-flex h-4 w-4 rounded-full bg-cyber-amber opacity-75 animate-pulse" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-cyber-amber shadow-amber" />
              </div>

              {/* Point 5: Tokyo */}
              <div className="absolute top-[95px] left-[680px] flex items-center justify-center">
                <span className="absolute inline-flex h-5 w-5 rounded-full bg-cyber-crimson opacity-75 animate-ping" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cyber-crimson shadow-crimson" />
              </div>
            </div>
          </div>

          {/* Threat Signals Log Table */}
          <div className="cyber-panel p-5 flex flex-col gap-4">
            <div className="border-b border-cyber-border pb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertOctagon className="w-5 h-5 text-cyber-crimson" />
                <h2 className="font-semibold text-sm">SECURITY INCIDENTS & THREAT LIST</h2>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-cyber-border text-gray-400">
                    <th className="py-2.5">SIGNAL ID</th>
                    <th className="py-2.5">TYPE / CATEGORY</th>
                    <th className="py-2.5">MSP SOURCE</th>
                    <th className="py-2.5">RISK RATING</th>
                    <th className="py-2.5 text-right">ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {threatSignals.map((signal) => (
                    <tr 
                      key={signal.id} 
                      onClick={() => setSelectedThreat(signal)}
                      className={`border-b border-cyber-border hover:bg-white/5 transition-colors cursor-pointer ${
                        selectedThreat?.id === signal.id ? "bg-white/5" : ""
                      }`}
                    >
                      <td className="py-3.5 font-mono text-cyber-indigo">{signal.id}</td>
                      <td className="py-3.5 font-semibold text-gray-200">{signal.type}</td>
                      <td className="py-3.5 text-gray-400 font-mono text-[10px]">{signal.source}</td>
                      <td className="py-3.5">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                          signal.risk === "CRITICAL"
                            ? "bg-cyber-crimson/20 text-cyber-crimson border-cyber-crimson/50"
                            : signal.risk === "HIGH"
                            ? "bg-cyber-crimson/10 text-cyber-crimson border-cyber-crimson/30"
                            : signal.risk === "MEDIUM"
                            ? "bg-cyber-amber/10 text-cyber-amber border-cyber-amber/30"
                            : "bg-white/5 text-gray-400 border-cyber-border"
                        }`}>
                          {signal.risk}
                        </span>
                      </td>
                      <td className="py-3.5 text-right">
                        <ChevronRight className="w-4 h-4 text-gray-500 inline-block" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Detailed Investigation Report Panel */}
        <div className="cyber-panel p-5 flex flex-col gap-5 h-full overflow-y-auto">
          <div className="border-b border-cyber-border pb-3 flex items-center gap-2">
            <FileText className="w-5 h-5 text-cyber-indigo" />
            <h2 className="font-semibold text-sm">FRAUD INVESTIGATION REPORT</h2>
          </div>

          {selectedThreat ? (
            <motion.div 
              key={selectedThreat.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-4 text-xs"
            >
              <div className="flex justify-between items-center bg-white/5 p-3 rounded-lg border border-cyber-border">
                <span className="text-gray-400">REPORT CODE:</span>
                <span className="font-mono text-cyber-indigo font-bold">{selectedThreat.id}</span>
              </div>

              <div className="flex flex-col gap-1">
                <span className="text-gray-400">INCIDENT CLASSIFICATION</span>
                <span className="font-bold text-sm text-white">{selectedThreat.type}</span>
              </div>

              <div className="flex flex-col gap-1">
                <span className="text-gray-400">DETECTION TIMESTAMP</span>
                <span className="font-mono text-gray-300 text-[10px]">{selectedThreat.timestamp}</span>
              </div>

              <div className="flex flex-col gap-1">
                <span className="text-gray-400">ORIGIN / DETECTOR NODE</span>
                <span className="font-semibold text-gray-200">{selectedThreat.source}</span>
              </div>

              <div className="flex flex-col gap-1.5 border-t border-cyber-border pt-3">
                <span className="text-gray-400">EXPLAINABLE AI THREAT ANALYSIS</span>
                <div className="bg-black/40 border border-cyber-border p-3 rounded-lg leading-relaxed text-gray-300 font-mono text-[10px]">
                  {selectedThreat.description}
                </div>
              </div>

              <div className="flex flex-col gap-2.5 border-t border-cyber-border pt-3">
                <span className="text-gray-400">MITIGATION PROTOCOLS</span>
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-2 text-cyber-emerald text-[10px] font-mono">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>IP address flagged & rate-limited.</span>
                  </div>
                  <div className="flex items-center gap-2 text-cyber-emerald text-[10px] font-mono">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Notified issuing registrar peer via MSP tunnel.</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-400 text-[10px] font-mono">
                    <Shield className="w-4 h-4 text-cyber-indigo" />
                    <span>Awaiting manual credential revocation check.</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-center text-gray-500 text-xs">
              Select an incident from the security signal feed to load details.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
