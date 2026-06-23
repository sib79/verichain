"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Eye, EyeOff, ShieldCheck, Key, Settings, Briefcase, FileText, CheckCircle2 } from "lucide-react";
import Link from "next/link";

interface VerificationLog {
  id: string;
  student: string;
  degree: string;
  institution: string;
  timestamp: string;
  status: "VERIFIED" | "FAILED";
  auditKey: string;
}

export default function EmployerPortal() {
  const [revealGpa, setRevealGpa] = useState<Record<string, boolean>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const logs: VerificationLog[] = [
    {
      id: "VL-903",
      student: "Aanya Patel",
      degree: "B.S. in Computer Science",
      institution: "MIT (MITMSP)",
      timestamp: "2026-06-20T21:40:02Z",
      status: "VERIFIED",
      auditKey: "aud:001:mit:9a2b8e4f..."
    },
    {
      id: "VL-902",
      student: "John Doe (REDACTED)",
      degree: "B.A. in History",
      institution: "Stanford (StanfordMSP)",
      timestamp: "2026-06-20T21:05:44Z",
      status: "FAILED",
      auditKey: "aud:002:stan:f3e2d1c0..."
    },
    {
      id: "VL-899",
      student: "Li Wei",
      degree: "Ph.D. in Physics",
      institution: "Stanford (StanfordMSP)",
      timestamp: "2026-06-19T11:15:30Z",
      status: "VERIFIED",
      auditKey: "aud:003:stan:d8c7b6a5..."
    }
  ];

  const handleCopyKey = (key: string, id: string) => {
    navigator.clipboard.writeText(key);
    setCopiedKey(id);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const toggleReveal = (id: string) => {
    setRevealGpa((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-wide">EMPLOYER VERIFICATION GATEWAY</h1>
          <p className="text-xs text-gray-400 cyber-console-text">RECRUITMENT INTEGRITY & VERIFICATION HISTORIES</p>
        </div>

        {/* Sub-navigation links */}
        <div className="flex flex-wrap gap-2 text-xs cyber-console-text text-gray-400">
          <Link href="/dashboard/employer/verify" className="hover:text-white transition-colors border border-cyber-border bg-white/5 px-3 py-1.5 rounded-lg">API CREDENTIALS</Link>
          <Link href="/dashboard/employer/reports" className="hover:text-white transition-colors border border-cyber-border bg-white/5 px-3 py-1.5 rounded-lg">VERIFICATION REPORTS</Link>
          <Link href="/dashboard/employer/history" className="hover:text-white transition-colors border border-cyber-border bg-white/5 px-3 py-1.5 rounded-lg">HISTORY LOGS</Link>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Columns: Verified History */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="cyber-panel p-5 flex flex-col gap-4">
            <div className="border-b border-cyber-border pb-3 flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-cyber-indigo" />
              <h2 className="font-semibold text-sm">CANDIDATE VERIFICATION AUDIT LOG</h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-cyber-border text-gray-400">
                    <th className="py-2.5">LOG ID</th>
                    <th className="py-2.5">CANDIDATE</th>
                    <th className="py-2.5">DEGREE / AUTHORITY</th>
                    <th className="py-2.5 font-mono text-[10px]">LEDGER AUDIT KEY</th>
                    <th className="py-2.5">STATUS</th>
                    <th className="py-2.5 text-right">ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr key={log.id} className="border-b border-cyber-border hover:bg-white/5 transition-colors">
                      <td className="py-3.5 font-mono text-cyber-indigo">{log.id}</td>
                      <td className="py-3.5 font-semibold text-gray-200">
                        {log.student}
                      </td>
                      <td className="py-3.5 text-gray-400">
                        <div>{log.degree}</div>
                        <div className="text-[10px] font-mono text-cyber-emerald">{log.institution}</div>
                      </td>
                      <td className="py-3.5 font-mono text-gray-500 text-[10px]">
                        {log.auditKey}
                      </td>
                      <td className="py-3.5">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                          log.status === "VERIFIED"
                            ? "bg-cyber-emerald/10 text-cyber-emerald border-cyber-emerald/30"
                            : "bg-cyber-crimson/10 text-cyber-crimson border-cyber-crimson/30"
                        }`}>
                          {log.status}
                        </span>
                      </td>
                      <td className="py-3.5 text-right">
                        <button
                          onClick={() => handleCopyKey(log.auditKey, log.id)}
                          className="text-[10px] text-cyber-indigo hover:text-white border border-cyber-indigo/30 bg-cyber-indigo/10 px-2 py-1 rounded transition-colors"
                        >
                          {copiedKey === log.id ? "COPIED!" : "COPY KEY"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: ATS Integration Widget */}
        <div className="flex flex-col gap-6">
          <div className="cyber-panel p-5 flex flex-col gap-4">
            <div className="border-b border-cyber-border pb-3 flex items-center gap-2">
              <Settings className="w-5 h-5 text-cyber-indigo" />
              <h2 className="font-semibold text-sm">ATS / HR INTEGRATION</h2>
            </div>
            
            <p className="text-xs text-gray-400 leading-relaxed">
              Connect your Greenhouse, Workday, or Lever accounts to automate qualifications checks at applicant screening stages.
            </p>

            <div className="flex flex-col gap-3.5 text-xs border-t border-cyber-border pt-3">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] text-gray-400">CLIENT SECRET KEY</span>
                <div className="flex items-center gap-2 bg-black/60 border border-cyber-border p-2 rounded-lg justify-between">
                  <span className="font-mono text-gray-500 text-[10px]">••••••••••••••••••••••••</span>
                  <Key className="w-4 h-4 text-cyber-indigo" />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <span className="text-[10px] text-gray-400">API GATEWAY ENDPOINT</span>
                <div className="bg-black/60 border border-cyber-border p-2 rounded-lg text-cyber-indigo text-[10px] font-mono select-all">
                  https://api.verichain.ai/v2/verify
                </div>
              </div>
            </div>

            <button className="bg-cyber-indigo hover:bg-cyber-indigo/80 text-white font-semibold py-2.5 rounded-lg text-xs transition-colors mt-2">
              REGENERATE ACCESS KEYS
            </button>
          </div>

          <div className="cyber-panel p-5 flex flex-col gap-3">
            <h2 className="font-semibold text-sm">INTEGRATED PEER NETWORKS</h2>
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs bg-white/[0.01] p-2.5 rounded-lg border border-cyber-border">
                <span className="text-gray-300">Workday Integration</span>
                <span className="text-cyber-emerald flex items-center gap-1 text-[10px] font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" /> ACTIVE
                </span>
              </div>
              <div className="flex items-center justify-between text-xs bg-white/[0.01] p-2.5 rounded-lg border border-cyber-border">
                <span className="text-gray-300">Greenhouse API</span>
                <span className="text-cyber-indigo flex items-center gap-1 text-[10px] font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" /> STAGING
                </span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
