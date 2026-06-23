"use client";

import Link from "next/link";
import { ArrowLeft, FileText, Download } from "lucide-react";

interface Report {
  id: string;
  candidate: string;
  degree: string;
  date: string;
}

export default function ReportsPage() {
  const reports: Report[] = [
    { id: "REP-401", candidate: "Aanya Patel", degree: "B.S. in Computer Science (MIT)", date: "2026-06-20" },
    { id: "REP-399", candidate: "Li Wei", degree: "Ph.D. in Physics (Stanford)", date: "2026-06-19" }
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
        <h1 className="text-2xl font-bold tracking-wide">VERIFICATION REPORTS</h1>
        <p className="text-xs text-gray-400 cyber-console-text">COMPLETED VERIFICATION PDF REPORT ARCHIVES</p>
      </div>

      <div className="cyber-panel p-5 flex flex-col gap-4">
        <h2 className="font-semibold text-sm border-b border-cyber-border pb-3 flex items-center gap-2">
          <FileText className="w-5 h-5 text-cyber-indigo" />
          <span>DOWNLOAD REPORT COPIES</span>
        </h2>

        <div className="flex flex-col gap-3.5 text-xs">
          {reports.map((r) => (
            <div key={r.id} className="bg-white/[0.02] border border-cyber-border p-4 rounded-lg flex items-center justify-between">
              <div className="flex flex-col gap-1">
                <span className="font-bold text-gray-200">{r.candidate} - {r.id}</span>
                <span className="text-[10px] text-gray-500 font-mono">{r.degree} | Date: {r.date}</span>
              </div>
              <button className="flex items-center gap-1 text-[10px] bg-cyber-indigo/10 border border-cyber-indigo/30 text-cyber-indigo px-3 py-1.5 rounded hover:bg-cyber-indigo hover:text-white transition-colors">
                <Download className="w-3.5 h-3.5" />
                <span>DOWNLOAD PDF</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
