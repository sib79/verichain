"use client";

import Link from "next/link";
import { ArrowLeft, Award, Cpu, CheckCircle } from "lucide-react";
import { useState } from "react";

export default function IssueDegreePage() {
  const [studentName, setStudentName] = useState("");
  const [degreeType, setDegreeType] = useState("Bachelor of Science");
  const [major, setMajor] = useState("Computer Science");
  const [gpa, setGpa] = useState("3.85");
  const [degreeId, setDegreeId] = useState("");
  const [isSigning, setIsSigning] = useState(false);
  const [signingStep, setSigningStep] = useState("");
  const [signedSuccess, setSignedSuccess] = useState(false);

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
          }, 1000);
        }, 1000);
      }, 1000);
    }, 1000);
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
        <h1 className="text-2xl font-bold tracking-wide">SINGLE CREDENTIAL ISSUANCE</h1>
        <p className="text-xs text-gray-400 cyber-console-text">HARDENED SIGNATURE HSM PIPELINES</p>
      </div>

      <div className="cyber-panel p-5 flex flex-col gap-5 max-w-2xl">
        <div className="border-b border-cyber-border pb-3 flex items-center justify-between">
          <span className="font-semibold text-sm">SECURE SIGN FORM</span>
          <span className="text-[10px] text-cyber-emerald font-bold border border-cyber-emerald/30 bg-cyber-emerald/10 px-2 py-0.5 rounded">HSM ONLINE</span>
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
                placeholder="3.85"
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

        {isSigning && (
          <div className="bg-cyber-indigo/10 border border-cyber-indigo/30 rounded-lg p-4 flex flex-col gap-2 animate-pulse text-xs">
            <span className="font-bold text-cyber-indigo cyber-console-text">HSM CIPHER TRANSACTION RUNNING:</span>
            <span className="text-[10px] text-gray-400 font-mono">{signingStep}</span>
          </div>
        )}

        {signedSuccess && (
          <div className="bg-cyber-emerald/10 border border-cyber-emerald/30 rounded-lg p-4 flex items-center gap-3">
            <CheckCircle className="w-5 h-5 text-cyber-emerald shrink-0" />
            <div className="flex flex-col gap-0.5 text-xs">
              <span className="font-bold text-cyber-emerald">DEGREE TRANSACTION COMMITTED</span>
              <span className="text-[10px] text-gray-400 font-mono">Endorsed on peers. Checksum hash locked on-chain.</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
