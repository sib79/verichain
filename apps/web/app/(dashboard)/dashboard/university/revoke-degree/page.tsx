"use client";

import Link from "next/link";
import { ArrowLeft, ShieldAlert, Cpu } from "lucide-react";
import { useState } from "react";

export default function RevokeDegreePage() {
  const [credId, setCredId] = useState("");
  const [reason, setReason] = useState("Academic Dishonesty");
  const [isRevoking, setIsRevoking] = useState(false);
  const [revokedList, setRevokedList] = useState<string[]>([
    "vc:cred:revoked-003",
    "vc:cred:expired-44"
  ]);

  const handleRevoke = (e: React.FormEvent) => {
    e.preventDefault();
    if (!credId) return;

    setIsRevoking(true);
    setTimeout(() => {
      setIsRevoking(false);
      setRevokedList((prev) => [credId, ...prev]);
      setCredId("");
    }, 1200);
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/dashboard/university" className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors cyber-console-text">
          <ArrowLeft className="w-4 h-4" />
          <span>BACK TO REGISTRAR OVERVIEW</span>
        </Link>
      </div>

      <div>
        <h1 className="text-2xl font-bold tracking-wide">REVOKE DEGREE REGISTRY</h1>
        <p className="text-xs text-gray-400 cyber-console-text">LEDGER KEY DE-ACTIVATION AND INVALIDS</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Form Panel */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="cyber-panel p-5 flex flex-col gap-4">
            <h2 className="font-semibold text-sm border-b border-cyber-border pb-3 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-cyber-crimson" />
              <span>REVOCATION COMMAND INTERFACE</span>
            </h2>

            <form onSubmit={handleRevoke} className="flex flex-col gap-4 text-xs">
              <div className="flex flex-col gap-1.5">
                <label className="text-gray-400 font-semibold">CREDENTIAL ID</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. vc:cred:invalid-001"
                  value={credId}
                  onChange={(e) => setCredId(e.target.value)}
                  disabled={isRevoking}
                  className="bg-white/5 border border-cyber-border px-3.5 py-2.5 rounded-lg focus:outline-none focus:border-cyber-indigo transition-colors"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-gray-400 font-semibold">REASON FOR DE-AUTHORIZATION</label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  disabled={isRevoking}
                  className="bg-[#0b0c15] border border-cyber-border px-3 py-2.5 rounded-lg focus:outline-none focus:border-cyber-indigo transition-colors"
                >
                  <option>Academic Dishonesty</option>
                  <option>Administrative Error</option>
                  <option>Student Withdrawal</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={isRevoking || !credId}
                className="bg-cyber-crimson hover:bg-cyber-crimson/80 text-white font-semibold py-2.5 rounded-lg transition-colors mt-2 disabled:opacity-50"
              >
                {isRevoking ? "EXECUTING LEDGER DE-ACTIVATION..." : "COMMIT REVOCATION TRANSACTION"}
              </button>
            </form>
          </div>
        </div>

        {/* Revoked List */}
        <div className="cyber-panel p-5 flex flex-col gap-4 h-[350px] overflow-y-auto">
          <h2 className="font-semibold text-sm border-b border-cyber-border pb-3">REVOKED DEGREE CACHE</h2>
          <div className="flex flex-col gap-2.5 text-xs">
            {revokedList.map((id, idx) => (
              <div key={idx} className="bg-white/5 border border-cyber-border p-2.5 rounded-lg font-mono text-[10px] text-cyber-crimson flex justify-between">
                <span>{id}</span>
                <span className="font-bold">REVOKED</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
