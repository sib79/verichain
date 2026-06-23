"use client";

import { motion } from "framer-motion";
import { AlertTriangle, ShieldCheck, TrendingUp, Users } from "lucide-react";
import { useDashboardStore } from "@/store/useDashboardStore";

export default function DashboardOverview() {
  const { activeAlerts } = useDashboardStore();

  const metrics = [
    { name: "Total Degrees Issued", value: "150", icon: Users, color: "text-cyber-indigo" },
    { name: "Verification Requests", value: "320", icon: ShieldCheck, color: "text-cyber-emerald" },
    { name: "Reconciliation Match", value: "100.0%", icon: TrendingUp, color: "text-cyber-emerald" },
    { name: "Flagged Threat Signals", value: activeAlerts.length.toString(), icon: AlertTriangle, color: "text-cyber-crimson" }
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-wide">SYSTEM OVERVIEW</h1>
        <p className="text-xs text-gray-400 cyber-console-text">REAL-TIME FORENSIC TELEMETRY FEED</p>
      </div>

      {/* Grid of metrics cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {metrics.map((m, idx) => {
          const Icon = m.icon;
          return (
            <motion.div
              key={m.name}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="cyber-panel p-5 flex items-center justify-between"
            >
              <div className="flex flex-col gap-1">
                <span className="text-xs text-gray-400">{m.name}</span>
                <span className="text-2xl font-bold tracking-tight">{m.value}</span>
              </div>
              <div className="p-3 bg-white/5 rounded-lg">
                <Icon className={`w-6 h-6 ${m.color}`} />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Main split-screen: Threat intelligence & Operational status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Threat Alerts Feed */}
        <div className="cyber-panel p-5 lg:col-span-2 flex flex-col gap-4">
          <div className="flex justify-between items-center border-b border-cyber-border pb-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-cyber-crimson" />
              <h2 className="font-semibold text-sm">THREAT SIGNAL LOGS</h2>
            </div>
            <span className="text-[10px] cyber-console-text text-cyber-crimson bg-cyber-crimson/10 px-2 py-0.5 rounded border border-cyber-crimson/30">
              MONITORING ACTIVE
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-cyber-border text-gray-400">
                  <th className="py-2">CREDENTIAL ID</th>
                  <th className="py-2">TIMESTAMP</th>
                  <th className="py-2">VERDICT</th>
                  <th className="py-2 text-right">RISK SCORE</th>
                </tr>
              </thead>
              <tbody>
                {activeAlerts.map((alert) => (
                  <tr key={alert.id} className="border-b border-cyber-border hover:bg-white/5 transition-colors">
                    <td className="py-3 font-mono text-cyber-indigo">{alert.id}</td>
                    <td className="py-3 text-gray-400 font-mono text-[10px]">{alert.timestamp}</td>
                    <td className="py-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                        alert.verdict === "TAMPERED" 
                          ? "bg-cyber-crimson/10 text-cyber-crimson border-cyber-crimson/30"
                          : "bg-cyber-amber/10 text-cyber-amber border-cyber-amber/30"
                      }`}>
                        {alert.verdict}
                      </span>
                    </td>
                    <td className="py-3 text-right font-mono font-bold text-cyber-crimson">
                      {(alert.riskScore * 100).toFixed(0)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* System Operations summary */}
        <div className="cyber-panel p-5 flex flex-col gap-4">
          <div className="border-b border-cyber-border pb-3">
            <h2 className="font-semibold text-sm">SECURITY INTEGRITY STATUS</h2>
          </div>

          <div className="flex-1 flex flex-col justify-center gap-4 py-4">
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs text-gray-400">
                <span>DATABASE CSFLE:</span>
                <span className="text-cyber-emerald font-bold">ACTIVE</span>
              </div>
              <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                <div className="bg-cyber-emerald h-full w-full" />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs text-gray-400">
                <span>HSM SIGNING TUNNEL:</span>
                <span className="text-cyber-emerald font-bold">STABLE</span>
              </div>
              <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                <div className="bg-cyber-emerald h-full w-[95%]" />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs text-gray-400">
                <span>LEDGER DRIFT SYNC:</span>
                <span className="text-cyber-emerald font-bold">SYNCHRONIZED</span>
              </div>
              <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                <div className="bg-cyber-emerald h-full w-full" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
