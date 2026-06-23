"use client";

import Link from "next/link";
import { ArrowLeft, Clock } from "lucide-react";

interface HistoryLog {
  id: string;
  candidate: string;
  degree: string;
  status: "VERIFIED" | "FAILED";
  timestamp: string;
}

export default function HistoryPage() {
  const history: HistoryLog[] = [
    { id: "VL-903", candidate: "Aanya Patel", degree: "B.S. in Computer Science (MIT)", status: "VERIFIED", timestamp: "2026-06-20T21:40:02Z" },
    { id: "VL-902", candidate: "John Doe (REDACTED)", degree: "B.A. in History (Stanford)", status: "FAILED", timestamp: "2026-06-20T21:05:44Z" },
    { id: "VL-899", candidate: "Li Wei", degree: "Ph.D. in Physics (Stanford)", status: "VERIFIED", timestamp: "2026-06-19T11:15:30Z" }
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/dashboard/employer" className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors cyber-console-text">
          <ArrowLeft className="w-4 h-4" />
          <span>BACK TO EMPLOYER OVERVIEW</span>
        </Link>
      </div>

      <div>
        <h1 className="text-2xl font-bold tracking-wide">VERIFICATION HISTORY FEED</h1>
        <p className="text-xs text-gray-400 cyber-console-text">CHRONOLOGICAL CANDIDATE LEDGER AUDITS RECORD</p>
      </div>

      <div className="cyber-panel p-5 flex flex-col gap-4">
        <h2 className="font-semibold text-sm border-b border-cyber-border pb-3 flex items-center gap-2">
          <Clock className="w-5 h-5 text-cyber-indigo" />
          <span>AUDITED SEARCHES HISTORICAL LOG</span>
        </h2>

        <div className="overflow-x-auto text-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-cyber-border text-gray-400 font-semibold">
                <th className="py-2.5">SEARCH ID</th>
                <th className="py-2.5">CANDIDATE</th>
                <th className="py-2.5">DEGREE / CREDENTIAL</th>
                <th className="py-2.5">STATUS</th>
                <th className="py-2.5 text-right font-mono text-[10px]">VERIFICATION TIMESTAMP</th>
              </tr>
            </thead>
            <tbody>
              {history.map((h) => (
                <tr key={h.id} className="border-b border-cyber-border hover:bg-white/5 transition-colors">
                  <td className="py-3.5 font-mono text-cyber-indigo font-bold">{h.id}</td>
                  <td className="py-3.5 text-gray-200 font-semibold">{h.candidate}</td>
                  <td className="py-3.5 text-gray-400">{h.degree}</td>
                  <td className="py-3.5">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                      h.status === "VERIFIED"
                        ? "bg-cyber-emerald/10 text-cyber-emerald border-cyber-emerald/30"
                        : "bg-cyber-crimson/10 text-cyber-crimson border-cyber-crimson/30"
                    }`}>
                      {h.status}
                    </span>
                  </td>
                  <td className="py-3.5 text-right text-gray-400 font-mono">{h.timestamp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
