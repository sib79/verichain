"use client";

import Link from "next/link";
import { ArrowLeft, ShieldAlert, FileText, CheckCircle } from "lucide-react";

interface Case {
  id: string;
  title: string;
  assignee: string;
  status: "OPEN" | "UNDER_REVIEW" | "RESOLVED";
  date: string;
}

export default function InvestigationsPage() {
  const cases: Case[] = [
    { id: "CASE-982", title: "Stanford ID duplication TR-9821 check", assignee: "Security Lead (MIT)", status: "OPEN", date: "2026-06-20" },
    { id: "CASE-970", title: "GPA mismatch evaluation for John Doe", assignee: "Audit Desk (Stanford)", status: "UNDER_REVIEW", date: "2026-06-20" },
    { id: "CASE-955", title: "Oxbridge domain phishing spoofing analysis", assignee: "Verification Agent auto", status: "RESOLVED", date: "2026-06-19" }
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
        <h1 className="text-2xl font-bold tracking-wide">INVESTIGATION CASE FILES</h1>
        <p className="text-xs text-gray-400 cyber-console-text">MANUAL AUDIT RECONCILIATIONS AND FRAUD FILE TRACKERS</p>
      </div>

      <div className="cyber-panel p-5 flex flex-col gap-4">
        <div className="border-b border-cyber-border pb-3 flex items-center justify-between">
          <span className="font-semibold text-sm">ACTIVE INVESTIGATIONS</span>
          <span className="text-[10px] text-gray-500 font-mono">3 ACTIVE CASES</span>
        </div>

        <div className="overflow-x-auto text-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-cyber-border text-gray-400 font-semibold">
                <th className="py-2.5">CASE ID</th>
                <th className="py-2.5">INCIDENT DETAILS</th>
                <th className="py-2.5">ASSIGNEE</th>
                <th className="py-2.5">STATUS</th>
                <th className="py-2.5 text-right font-mono text-[10px]">CREATION DATE</th>
              </tr>
            </thead>
            <tbody>
              {cases.map((c) => (
                <tr key={c.id} className="border-b border-cyber-border hover:bg-white/5 transition-colors">
                  <td className="py-3.5 font-mono text-cyber-indigo font-bold">{c.id}</td>
                  <td className="py-3.5 text-gray-200 font-semibold">{c.title}</td>
                  <td className="py-3.5 text-gray-400">{c.assignee}</td>
                  <td className="py-3.5">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                      c.status === "OPEN"
                        ? "bg-cyber-crimson/10 text-cyber-crimson border-cyber-crimson/30 animate-pulse"
                        : c.status === "UNDER_REVIEW"
                        ? "bg-cyber-amber/10 text-cyber-amber border-cyber-amber/30"
                        : "bg-cyber-emerald/10 text-cyber-emerald border-cyber-emerald/30"
                    }`}>
                      {c.status}
                    </span>
                  </td>
                  <td className="py-3.5 text-right font-mono text-gray-400">{c.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
