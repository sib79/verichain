"use client";

import Link from "next/link";
import { Shield, Users, Landmark, Key, HeartPulse, ChevronRight } from "lucide-react";

export default function AdminOverviewPage() {
  const sections = [
    { title: "User Access Control", path: "/dashboard/admin/users", icon: Users, desc: "Manage portal administrators, MSP memberships, and login configurations.", color: "text-cyber-indigo" },
    { title: "University Mappings", path: "/dashboard/admin/universities", icon: Landmark, desc: "Register accredited university authorities and map custom HSM endpoints.", color: "text-cyber-emerald" },
    { title: "RBAC Access Roles", path: "/dashboard/admin/roles", icon: Key, desc: "Fine-tune system roles, security scopes, and API authorization weights.", color: "text-cyber-indigo" },
    { title: "Fabric System Health", path: "/dashboard/admin/system-health", icon: HeartPulse, desc: "Monitor network endorsement delays, peer CPU usages, and database drifts.", color: "text-cyber-crimson" }
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-wide">SYSTEM ADMINISTRATOR HUB</h1>
        <p className="text-xs text-gray-400 cyber-console-text">CENTRAL ACCESS CONTROLS AND ENDPOINT CONFIGS</p>
      </div>

      {/* Grid of options */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {sections.map((s, idx) => {
          const Icon = s.icon;
          return (
            <Link key={idx} href={s.path} className="cyber-panel p-5 flex items-start gap-4 hover:scale-[1.01] transition-transform cursor-pointer">
              <div className="p-3 bg-white/5 rounded-lg shrink-0">
                <Icon className={`w-6 h-6 ${s.color}`} />
              </div>
              <div className="flex-1 flex flex-col gap-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-white">{s.title}</span>
                  <ChevronRight className="w-4 h-4 text-gray-500" />
                </div>
                <p className="text-gray-400 leading-relaxed">{s.desc}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
