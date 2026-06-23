"use client";

import Link from "next/link";
import { ArrowLeft, Key, Check } from "lucide-react";

export default function RolesPage() {
  const roles = [
    { title: "RegistrarAdmin", scopes: ["issueCredential", "revokeCredential", "readLedger"] },
    { title: "Auditor", scopes: ["readLedger", "readReports", "verifyHashes"] },
    { title: "SuperAdmin", scopes: ["issueCredential", "revokeCredential", "readLedger", "manageUsers", "managePeers"] }
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/dashboard/admin" className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors cyber-console-text">
          <ArrowLeft className="w-4 h-4" />
          <span>BACK TO ADMIN HUB</span>
        </Link>
      </div>

      <div>
        <h1 className="text-2xl font-bold tracking-wide">RBAC PERMISSION ROLES</h1>
        <p className="text-xs text-gray-400 cyber-console-text">FINE-TUNE ROLE-BASED ACCESS CONTROL (RBAC) SCOPES</p>
      </div>

      <div className="cyber-panel p-5 flex flex-col gap-4">
        <h2 className="font-semibold text-sm border-b border-cyber-border pb-3 flex items-center gap-2">
          <Key className="w-5 h-5 text-cyber-indigo" />
          <span>ROLE-BASED SCOPE DEFINITIONS</span>
        </h2>

        <div className="flex flex-col gap-4.5 text-xs">
          {roles.map((r, idx) => (
            <div key={idx} className="bg-white/[0.02] border border-cyber-border p-4.5 rounded-lg flex flex-col gap-2">
              <span className="font-bold text-sm text-cyber-indigo font-mono">{r.title}</span>
              <div className="flex flex-wrap gap-2 mt-1">
                {r.scopes.map((s, i) => (
                  <span key={i} className="flex items-center gap-1 bg-cyber-emerald/10 border border-cyber-emerald/30 text-cyber-emerald px-2 py-0.5 rounded text-[10px] font-mono">
                    <Check className="w-3 h-3" />
                    <span>{s}</span>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
