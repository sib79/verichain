"use client";

import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";

interface Credential {
  id: string;
  hash: string;
  type: string;
  issued: string;
}

export default function CredentialsPage() {
  const credentials: Credential[] = [
    { id: "vc:cred:valid-001", hash: "3a7bd3e2360a4f526c8b9079...", type: "B.S. in Computer Science", issued: "2026-05-30" },
    { id: "vc:cred:stanford-409", hash: "6e6836b378495e4148afc8b9...", type: "B.S. in Biology", issued: "2026-06-15" }
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/dashboard/university" className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors cyber-console-text">
          <ArrowLeft className="w-4 h-4" />
          <span>BACK TO REGISTRAR OVERVIEW</span>
        </Link>
      </div>

      <div>
        <h1 className="text-2xl font-bold tracking-wide">CREDENTIALS REGISTRY</h1>
        <p className="text-xs text-gray-400 cyber-console-text">LEDGER ISSUED CERTIFICATE CHECKSUM REGISTER</p>
      </div>

      <div className="cyber-panel p-5 flex flex-col gap-4">
        <h2 className="font-semibold text-sm border-b border-cyber-border pb-3 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-cyber-emerald" />
          <span>LEDGER VERIFICATION TOKENS</span>
        </h2>

        <div className="overflow-x-auto text-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-cyber-border text-gray-400 font-semibold">
                <th className="py-2.5">CREDENTIAL ID</th>
                <th className="py-2.5">CERTIFICATE HASH</th>
                <th className="py-2.5">DEGREE TYPE</th>
                <th className="py-2.5 text-right">DATE ISSUED</th>
              </tr>
            </thead>
            <tbody>
              {credentials.map((c) => (
                <tr key={c.id} className="border-b border-cyber-border hover:bg-white/5 transition-colors">
                  <td className="py-3.5 font-mono text-cyber-indigo">{c.id}</td>
                  <td className="py-3.5 font-mono text-gray-500 text-[10px]">{c.hash}</td>
                  <td className="py-3.5 text-gray-200 font-semibold">{c.type}</td>
                  <td className="py-3.5 text-right text-gray-400 font-mono">{c.issued}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
