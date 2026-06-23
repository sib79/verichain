"use client";

import Link from "next/link";
import { ArrowLeft, Database } from "lucide-react";

interface Tx {
  txId: string;
  block: string;
  type: string;
  timestamp: string;
}

export default function TransactionsPage() {
  const txs: Tx[] = [
    { txId: "tx-f92a10b9385c...", block: "10472", type: "DegreeIssuance", timestamp: "2026-06-20T22:00:00Z" },
    { txId: "tx-e8c1b3f9012d...", block: "10471", type: "DegreeTamperAlert", timestamp: "2026-06-20T21:45:00Z" }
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
        <h1 className="text-2xl font-bold tracking-wide">LEDGER TRANSACTIONS</h1>
        <p className="text-xs text-gray-400 cyber-console-text">HYPERLEDGER FABRIC TRANSACTION BLOCK AUDITS</p>
      </div>

      <div className="cyber-panel p-5 flex flex-col gap-4">
        <h2 className="font-semibold text-sm border-b border-cyber-border pb-3 flex items-center gap-2">
          <Database className="w-5 h-5 text-cyber-indigo" />
          <span>RECENT FABRIC LEDGER BLOCKS</span>
        </h2>

        <div className="overflow-x-auto text-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-cyber-border text-gray-400 font-semibold">
                <th className="py-2.5">TRANSACTION ID</th>
                <th className="py-2.5">BLOCK HEIGHT</th>
                <th className="py-2.5">CONTRACT FUNCTION</th>
                <th className="py-2.5 text-right font-mono text-[10px]">LEDGER TIMESTAMP</th>
              </tr>
            </thead>
            <tbody>
              {txs.map((t, idx) => (
                <tr key={idx} className="border-b border-cyber-border hover:bg-white/5 transition-colors">
                  <td className="py-3.5 font-mono text-cyber-indigo">{t.txId}</td>
                  <td className="py-3.5 font-mono text-cyber-emerald font-bold">#{t.block}</td>
                  <td className="py-3.5 font-semibold text-gray-200">{t.type}</td>
                  <td className="py-3.5 text-right text-gray-400 font-mono">{t.timestamp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
