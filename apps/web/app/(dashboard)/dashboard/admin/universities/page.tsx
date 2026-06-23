"use client";

import Link from "next/link";
import { ArrowLeft, Landmark, Settings } from "lucide-react";

interface UniversityMapping {
  mspId: string;
  name: string;
  endpoint: string;
  status: "ONLINE" | "OFFLINE";
}

export default function UniversitiesPage() {
  const mappings: UniversityMapping[] = [
    { mspId: "MITMSP", name: "Massachusetts Institute of Technology", endpoint: "hsm://hsm.mit.edu:8443", status: "ONLINE" },
    { mspId: "StanfordMSP", name: "Stanford University", endpoint: "hsm://hsm.stanford.edu:8443", status: "ONLINE" },
    { mspId: "HarvardMSP", name: "Harvard University Registrar", endpoint: "hsm://hsm.harvard.edu:8443", status: "OFFLINE" }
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
        <h1 className="text-2xl font-bold tracking-wide">UNIVERSITY MSP MAPPINGS</h1>
        <p className="text-xs text-gray-400 cyber-console-text">REGISTER ACCREDITED INSTITUTIONS AND CONNECT SECURE HSM KEY STORAGE</p>
      </div>

      <div className="cyber-panel p-5 flex flex-col gap-4">
        <h2 className="font-semibold text-sm border-b border-cyber-border pb-3 flex items-center gap-2">
          <Landmark className="w-5 h-5 text-cyber-indigo" />
          <span>INSTITUTION PEER RESOLUTION TABLE</span>
        </h2>

        <div className="overflow-x-auto text-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-cyber-border text-gray-400 font-semibold">
                <th className="py-2.5">MSP IDENTIFIER</th>
                <th className="py-2.5">OFFICIAL NAME</th>
                <th className="py-2.5 font-mono text-[10px]">HSM GATEWAY TUNNEL</th>
                <th className="py-2.5 text-right">STATUS</th>
              </tr>
            </thead>
            <tbody>
              {mappings.map((m, idx) => (
                <tr key={idx} className="border-b border-cyber-border hover:bg-white/5 transition-colors">
                  <td className="py-3.5 font-mono text-cyber-indigo font-bold">{m.mspId}</td>
                  <td className="py-3.5 text-gray-200 font-semibold">{m.name}</td>
                  <td className="py-3.5 text-gray-400 font-mono text-[10px]">{m.endpoint}</td>
                  <td className="py-3.5 text-right">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                      m.status === "ONLINE"
                        ? "bg-cyber-emerald/10 text-cyber-emerald border-cyber-emerald/30"
                        : "bg-cyber-crimson/10 text-cyber-crimson border-cyber-crimson/30"
                    }`}>
                      {m.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
