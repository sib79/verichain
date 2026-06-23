"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  Award,
  Cpu,
  Database,
  Globe,
  Home,
  Menu,
  ShieldCheck,
  TrendingUp,
  X,
  AlertOctagon,
  Briefcase,
  Wallet
} from "lucide-react";
import { useDashboardStore } from "../../store/useDashboardStore";

interface DashboardShellProps {
  children: React.ReactNode;
}

export const DashboardShell = ({ children }: DashboardShellProps) => {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [timeStr, setTimeStr] = useState("");
  const { fabricPeerStatus } = useDashboardStore();

  useEffect(() => {
    const updateTime = () => {
      setTimeStr(new Date().toISOString());
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const navItems = [
    { name: "Overview Hub", path: "/dashboard", icon: Home },
    { name: "3D Trust Graph", path: "/dashboard/explorer", icon: Globe },
    { name: "Credential Verification", path: "/dashboard/verify", icon: ShieldCheck },
    { name: "AI Operations Center", path: "/dashboard/ai-ops", icon: Cpu },
    { name: "Fraud Intelligence", path: "/dashboard/fraud-intel", icon: AlertOctagon },
    { name: "University Portal", path: "/dashboard/university", icon: Award },
    { name: "Employer Portal", path: "/dashboard/employer", icon: Briefcase },
    { name: "Student Wallet", path: "/wallet", icon: Wallet }
  ];

  return (
    <div className="flex h-screen bg-cyber-bg text-white overflow-hidden">
      {/* Sidebar Navigation */}
      <AnimatePresence mode="wait">
        {sidebarOpen && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 260, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col h-full bg-[#03040c] border-r border-cyber-border shrink-0 z-20"
          >
            {/* Sidebar Branding */}
            <div className="flex items-center gap-2 px-6 py-5 border-b border-cyber-border">
              <Award className="w-6 h-6 text-cyber-emerald shadow-emerald animate-pulse" />
              <span className="font-bold text-sm tracking-widest cyber-console-text text-cyber-emerald">
                VERICHAIN AI
              </span>
            </div>

            {/* Navigation links */}
            <nav className="flex-1 px-4 py-6 flex flex-col gap-1.5 overflow-y-auto">
              {navItems.map((item) => {
                const isActive = pathname === item.path;
                const Icon = item.icon;
                return (
                  <Link key={item.path} href={item.path} passHref legacyBehavior>
                    <motion.a
                      whileHover={{ scale: 1.02, x: 4 }}
                      className={`flex items-center gap-3.5 px-4.5 py-3 rounded-lg text-sm transition-colors cursor-pointer ${
                        isActive
                          ? "bg-cyber-indigo/20 border border-cyber-indigo/50 text-white shadow-neon"
                          : "text-gray-400 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <Icon className={`w-5 h-5 ${isActive ? "text-cyber-indigo" : ""}`} />
                      <span>{item.name}</span>
                    </motion.a>
                  </Link>
                );
              })}
            </nav>

            {/* System Version overlay */}
            <div className="p-5 border-t border-cyber-border flex flex-col gap-1 text-[10px] cyber-console-text text-gray-500">
              <div>PLATFORM: v2.0-ENTERPRISE</div>
              <div>ENVIRONMENT: PRODUCTION</div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Panel Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {/* Header telemetry ribbon */}
        <header className="flex justify-between items-center px-6 py-4.5 bg-[#03040c] border-b border-cyber-border relative z-10 shrink-0">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="text-gray-400 hover:text-white transition-colors"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div className="flex items-center gap-2 text-xs cyber-console-text text-gray-400">
              <Database className="w-4 h-4 text-cyber-indigo" />
              <span>PEER STATUS:</span>
              <span
                className={`font-semibold ${
                  fabricPeerStatus === "CONNECTED" ? "text-cyber-emerald" : "text-cyber-crimson"
                }`}
              >
                {fabricPeerStatus === "CONNECTED" ? "ONLINE" : "OFFLINE"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-6">
            {/* Live throughput indicator */}
            <div className="hidden md:flex items-center gap-2 text-[11px] cyber-console-text text-gray-400">
              <TrendingUp className="w-4 h-4 text-cyber-emerald" />
              <span>TRANSACTIONS: 147.2 TPS</span>
            </div>
            {/* Real-time UTC Timestamp */}
            <div className="hidden lg:block text-xs cyber-console-text text-gray-400 font-mono">
              {timeStr}
            </div>
          </div>
        </header>

        {/* Dashboard inner panels */}
        <main className="flex-1 overflow-y-auto p-6 relative bg-cyber-bg">
          {/* Futuristic grid background overlay */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(99,102,241,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(99,102,241,0.02)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />
          
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="relative z-10"
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
};
