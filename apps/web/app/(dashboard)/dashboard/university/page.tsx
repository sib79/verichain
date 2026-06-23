"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Award, ShieldAlert, Cpu, FileSpreadsheet, PlusCircle, CheckCircle, Database } from "lucide-react";
import Link from "next/link";

interface BatchJob {
  id: string;
  count: number;
  status: "COMPLETED" | "PROCESSING" | "FAILED";
  timestamp: string;
  mspId: string;
}

export default function UniversityPortal() {
  const [studentName, setStudentName] = useState("");
  const [degreeType, setDegreeType] = useState("Bachelor of Science");
  const [major, setMajor] = useState("Computer Science");
  const [gpa, setGpa] = useState("3.85");
  const [degreeId, setDegreeId] = useState("");
  const [isSigning, setIsSigning] = useState(false);
  const [signingStep, setSigningStep] = useState("");
  const [signedSuccess, setSignedSuccess] = useState(false);

  const [batches, setBatches] = useState<BatchJob[]>([
    { id: "batch-2026-06A", count: 48, status: "COMPLETED", timestamp: "2026-06-18T10:00:00Z", mspId: "MITMSP" },
    { id: "batch-2026-06B", count: 125, status: "COMPLETED", timestamp: "2026-06-19T14:30:00Z", mspId: "MITMSP" },
    { id: "batch-2026-06C", count: 8, status: "PROCESSING", timestamp: "2026-06-20T22:00:00Z", mspId: "MITMSP" }
  ]);

  const handleIssue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName || !degreeId || !gpa) return;

    setIsSigning(true);
    setSignedSuccess(false);
    setSigningStep("Connecting to HSM Key Management Service...");

    setTimeout(() => {
      setSigningStep("Hashing document canonical metadata (SHA-256)...");
      setTimeout(() => {
        setSigningStep("Signing hash with University private EC key (secp256k1)...");
        setTimeout(() => {
          setSigningStep("Committing signature verification block to Hyperledger Fabric...");
          setTimeout(() => {
            setIsSigning(false);
            setSignedSuccess(true);
            setStudentName("");
            setDegreeId("");
            setGpa("3.85");
            // Add to batch/activity log
            setBatches((prev) => [
              {
                id: `batch-manual-${Math.floor(Math.random() * 1000)}`,
                count: 1,
                status: "COMPLETED",
                timestamp: new Date().toISOString(),
                mspId: "MITMSP"
              },
              ...prev
            ]);
          }, 1000);
        }, 1000);
      }, 1000);
    }, 1000);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-wide">UNIVERSITY REGISTRAR CONTROL CENTER</h1>
          <p className="text-xs text-gray-400 cyber-console-text">HARDENED CREDENTIAL ISSUANCE PROTOCOLS</p>
        </div>

        {/* Sub-navigation links */}
        <div className="flex flex-wrap gap-2 text-xs cyber-console-text text-gray-400">
          <Link href="/dashboard/university/issue-degree" className="hover:text-white transition-colors border border-cyber-border bg-white/5 px-3 py-1.5 rounded-lg">ISSUE FORM</Link>
          <Link href="/dashboard/university/revoke-degree" className="hover:text-white transition-colors border border-cyber-border bg-white/5 px-3 py-1.5 rounded-lg">REVOCATION REGISTRY</Link>
          <Link href="/dashboard/university/students" className="hover:text-white transition-colors border border-cyber-border bg-white/5 px-3 py-1.5 rounded-lg">STUDENTS LIST</Link>
          <Link href="/dashboard/university/credentials" className="hover:text-white transition-colors border border-cyber-border bg-white/5 px-3 py-1.5 rounded-lg">CREDENTIALS</Link>
          <Link href="/dashboard/university/transactions" className="hover:text-white transition-colors border border-cyber-border bg-white/5 px-3 py-1.5 rounded-lg">BLOCKS TRANSACTIONS</Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Columns: Hardened Issuance Form */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="cyber-panel p-5 flex flex-col gap-5">
            <div className="border-b border-cyber-border pb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-cyber-emerald" />
                <h2 className="font-semibold text-sm">SINGLE DEGREE ISSUANCE</h2>
              </div>
              <div className="flex items-center gap-1.5 px-2 py-0.5 rounded border border-cyber-emerald/30 bg-cyber-emerald/10 text-cyber-emerald text-[10px] cyber-console-text font-bold">
                HSM CONNECTED
              </div>
            </div>

            <form onSubmit={handleIssue} className="flex flex-col gap-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-gray-400 font-semibold">STUDENT FULL NAME</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Aanya Patel"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    disabled={isSigning}
                    className="bg-white/5 border border-cyber-border px-3.5 py-2 rounded-lg focus:outline-none focus:border-cyber-indigo transition-colors"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-gray-400 font-semibold">UNI CREDENTIAL ID</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. vc:cred:valid-001"
                    value={degreeId}
                    onChange={(e) => setDegreeId(e.target.value)}
                    disabled={isSigning}
                    className="bg-white/5 border border-cyber-border px-3.5 py-2 rounded-lg focus:outline-none focus:border-cyber-indigo transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-gray-400 font-semibold">DEGREE TYPE</label>
                  <select
                    value={degreeType}
                    onChange={(e) => setDegreeType(e.target.value)}
                    disabled={isSigning}
                    className="bg-[#0b0c15] border border-cyber-border px-3 py-2 rounded-lg focus:outline-none focus:border-cyber-indigo transition-colors"
                  >
                    <option>Bachelor of Science</option>
                    <option>Bachelor of Arts</option>
                    <option>Master of Science</option>
                    <option>Doctor of Philosophy</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-gray-400 font-semibold">MAJOR FIELD</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Computer Science"
                    value={major}
                    onChange={(e) => setMajor(e.target.value)}
                    disabled={isSigning}
                    className="bg-white/5 border border-cyber-border px-3.5 py-2 rounded-lg focus:outline-none focus:border-cyber-indigo transition-colors"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-gray-400 font-semibold">GPA VALUE</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="4"
                    required
                    placeholder="e.g. 3.85"
                    value={gpa}
                    onChange={(e) => setGpa(e.target.value)}
                    disabled={isSigning}
                    className="bg-white/5 border border-cyber-border px-3.5 py-2 rounded-lg focus:outline-none focus:border-cyber-indigo transition-colors"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-2 border-t border-cyber-border pt-4">
                <button
                  type="submit"
                  disabled={isSigning}
                  className="bg-cyber-indigo hover:bg-cyber-indigo/80 px-6 py-2.5 rounded-lg font-semibold transition-colors disabled:opacity-50 text-white flex items-center gap-2"
                >
                  <Cpu className="w-4 h-4" />
                  <span>SECURE HSM SIGN & ISSUE</span>
                </button>
              </div>
            </form>

            {/* In-Progress Signing State */}
            {isSigning && (
              <div className="bg-cyber-indigo/10 border border-cyber-indigo/30 rounded-lg p-4 flex flex-col gap-2 animate-pulse">
                <span className="font-bold text-cyber-indigo cyber-console-text text-xs">CRYPTOGRAPHIC HANDSHAKE RUNNING:</span>
                <span className="text-[10px] text-gray-400 font-mono">{signingStep}</span>
              </div>
            )}

            {/* Success feedback */}
            {signedSuccess && (
              <div className="bg-cyber-emerald/10 border border-cyber-emerald/30 rounded-lg p-4 flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-cyber-emerald shrink-0" />
                <div className="flex flex-col gap-0.5 text-xs">
                  <span className="font-bold text-cyber-emerald">CREDENTIAL ISSUED & COMMITTED</span>
                  <span className="text-[10px] text-gray-400 font-mono">Endorsed on Fabric Peers. Signature metadata broadcasted successfully.</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Bulk Operations & Ledger Audit */}
        <div className="flex flex-col gap-6">
          
          {/* Bulk Ingestion */}
          <div className="cyber-panel p-5 flex flex-col gap-4">
            <div className="border-b border-cyber-border pb-3 flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-cyber-indigo" />
              <h2 className="font-semibold text-sm">BULK LEDGER INGESTION</h2>
            </div>
            
            <p className="text-xs text-gray-400 leading-relaxed">
              Upload class registries in signed CSV or JSON format to queue automated bulk HSM signature pipelines.
            </p>

            <div className="border border-dashed border-cyber-border rounded-lg p-5 flex flex-col items-center justify-center gap-2 cursor-pointer bg-white/[0.01] hover:bg-white/[0.02] transition-colors">
              <PlusCircle className="w-8 h-8 text-cyber-indigo" />
              <span className="text-xs font-semibold text-gray-300">Upload Registry File</span>
              <span className="text-[10px] text-gray-500">JSON/CSV limit: 20MB</span>
            </div>
          </div>

          {/* Batch Status */}
          <div className="cyber-panel p-5 flex flex-col gap-4">
            <div className="border-b border-cyber-border pb-3 flex items-center gap-2">
              <Database className="w-5 h-5 text-cyber-indigo" />
              <h2 className="font-semibold text-sm">ISSUANCE BATCH FEED</h2>
            </div>

            <div className="flex flex-col gap-3">
              {batches.map((b) => (
                <div key={b.id} className="bg-white/[0.02] border border-cyber-border p-3 rounded-lg flex items-center justify-between text-xs">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-bold text-gray-200">{b.id}</span>
                    <span className="text-[10px] text-gray-400 font-mono">Degrees: {b.count} | MSP: {b.mspId}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-semibold border ${
                    b.status === "COMPLETED" 
                      ? "bg-cyber-emerald/10 text-cyber-emerald border-cyber-emerald/30"
                      : "bg-cyber-indigo/10 text-cyber-indigo border-cyber-indigo/30 animate-pulse"
                  }`}>
                    {b.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
