"use client";

import Link from "next/link";
import { ArrowLeft, Users, UserPlus } from "lucide-react";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  mspId: string;
}

export default function UsersPage() {
  const users: AdminUser[] = [
    { id: "USR-01", name: "MIT Registrar", email: "registrar@mit.edu", role: "RegistrarAdmin", mspId: "MITMSP" },
    { id: "USR-02", name: "Stanford Audit Team", email: "audit@stanford.edu", role: "Auditor", mspId: "StanfordMSP" },
    { id: "USR-03", name: "Global Admin Desk", email: "super@verichain.ai", role: "SuperAdmin", mspId: "PlatformMSP" }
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
        <h1 className="text-2xl font-bold tracking-wide">USER ACCESS CONTROL</h1>
        <p className="text-xs text-gray-400 cyber-console-text">MANAGE PORTAL ADMINISTRATIVE MEMBERS AND CREDENTIAL ENTITIES</p>
      </div>

      <div className="cyber-panel p-5 flex flex-col gap-4">
        <div className="border-b border-cyber-border pb-3 flex justify-between items-center">
          <span className="font-semibold text-sm">PORTAL MEMBERSHIP LIST</span>
          <button className="flex items-center gap-1.5 bg-cyber-indigo hover:bg-cyber-indigo/80 text-white px-3 py-1.5 rounded text-[10px] font-semibold transition-colors">
            <UserPlus className="w-3.5 h-3.5" />
            <span>INVITE NEW ADMIN</span>
          </button>
        </div>

        <div className="overflow-x-auto text-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-cyber-border text-gray-400 font-semibold">
                <th className="py-2.5">USER ID</th>
                <th className="py-2.5">NAME</th>
                <th className="py-2.5">EMAIL</th>
                <th className="py-2.5">ROLE PROFILE</th>
                <th className="py-2.5 text-right font-mono text-[10px]">MSP ENDPOINT</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-cyber-border hover:bg-white/5 transition-colors">
                  <td className="py-3.5 font-mono text-cyber-indigo font-bold">{u.id}</td>
                  <td className="py-3.5 text-gray-200 font-semibold">{u.name}</td>
                  <td className="py-3.5 text-gray-400 font-mono">{u.email}</td>
                  <td className="py-3.5 text-gray-400">{u.role}</td>
                  <td className="py-3.5 text-right font-mono text-cyber-emerald font-bold">{u.mspId}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
