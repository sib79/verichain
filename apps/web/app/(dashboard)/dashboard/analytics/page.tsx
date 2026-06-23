"use client";

import Link from "next/link";
import { TrendingUp, Database, Brain, ShieldAlert, ChevronRight } from "lucide-react";

export default function AnalyticsOverviewPage() {
  const sections = [
    { title: "Blockchain Analytics", path: "/dashboard/analytics/blockchain", icon: Database, desc: "Track Fabric ledger throughput, confirmation times, and sync logs.", color: "text-cyber-indigo" },
    { title: "AI Decision Performance", path: "/dashboard/analytics/ai", icon: Brain, desc: "Evaluate model confidence distributions and verification success values.", color: "text-cyber-emerald" },
    { title: "Fraud Trend Reports", path: "/dashboard/analytics/fraud", icon: ShieldAlert, desc: "Monitor velocity violations, geographical risk alerts, and malicious IP clusters.", color: "text-cyber-crimson" }
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-wide">ANALYTICS & INTEL CENTER</h1>
        <p className="text-xs text-gray-400 cyber-console-text">COGNITIVE HISTORICAL STATISTICS AND PERFORMANCE FEED</p>
      </div>

      {/* Grid of options */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {sections.map((s, idx) => {
          const Icon = s.icon;
          return (
            <Link key={idx} href={s.path} className="cyber-panel p-5 flex flex-col gap-3 hover:scale-[1.01] transition-transform cursor-pointer justify-between">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-white/5 rounded-lg shrink-0">
                  <Icon className={`w-6 h-6 ${s.color}`} />
                </div>
                <div className="flex flex-col gap-1 text-xs">
                  <span className="font-bold text-sm text-white">{s.title}</span>
                  <p className="text-gray-400 leading-relaxed mt-1">{s.desc}</p>
                </div>
              </div>
              <div className="flex justify-end border-t border-cyber-border pt-3 mt-2 text-[10px] cyber-console-text text-gray-500 items-center gap-1">
                <span>OPEN REPORT</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
