"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileUp, ShieldAlert, ShieldCheck, Loader2 } from "lucide-react";

export default function VerifyPage() {
  const [file, setFile] = useState<File | null>(null);
  const [scanning, setScanning] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [result, setResult] = useState<any | null>(null);
  const [credId, setCredId] = useState("");

  const scanSteps = [
    "Analyzing PDF byte structure...",
    "Extracting XMP and DocInfo metadata fields...",
    "Recomputing off-chain canonical text hash...",
    "Querying Hyperledger Fabric ledger status...",
    "Comparing cryptographic commitments..."
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      triggerScan(e.target.files[0].name);
    }
  };

  const triggerScan = (name: string) => {
    setScanning(true);
    setResult(null);
    setScanStep(0);

    // Simulate scanning steps
    const interval = setInterval(() => {
      setScanStep((prev) => {
        if (prev >= scanSteps.length - 1) {
          clearInterval(interval);
          setTimeout(() => {
            setScanning(false);
            // Return verification result
            const isTampered = name.includes("tampered") || credId.includes("002");
            setResult({
              verdict: isTampered ? "TAMPERED" : "VERIFIED",
              riskScore: isTampered ? 0.75 : 0.0,
              confidence: isTampered ? 0.50 : 1.0,
              hashMatch: !isTampered,
              issuer: "Massachusetts Institute of Technology (MITMSP)",
              issuedAt: "2026-05-30T14:02:11Z",
              student: isTampered ? "John Doe" : "Aanya Patel",
              explanation: isTampered 
                ? "WARNING: Cryptographic hash mismatch detected. The off-chain GPA field was altered from 3.50 to 4.00, breaking canonical hash validation committed in Block #10471."
                : "SUCCESS: Cryptographic signature and ledger commitment match. The document is verified as untampered and active on-chain."
            });
          }, 600);
          return prev;
        }
        return prev + 1;
      });
    }, 800);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (credId) {
      triggerScan(credId);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-wide">DEGREE VERIFICATION CENTER</h1>
        <p className="text-xs text-gray-400 cyber-console-text">ZERO-TRUST CRYPTOGRAPHIC PROOF VALIDATION GATE</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Verification Form & Dropzone Panel */}
        <div className="cyber-panel p-5 lg:col-span-2 flex flex-col gap-5">
          <div className="border-b border-cyber-border pb-3">
            <h2 className="font-semibold text-sm">CREDENTIAL SUBMISSION</h2>
          </div>

          {/* Form */}
          <form onSubmit={handleManualSubmit} className="flex gap-3">
            <input
              type="text"
              placeholder="Enter Credential ID (e.g. vc:cred:valid-001)"
              value={credId}
              onChange={(e) => setCredId(e.target.value)}
              className="flex-1 bg-white/5 border border-cyber-border px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-cyber-indigo transition-colors"
            />
            <button
              type="submit"
              disabled={scanning || !credId}
              className="bg-cyber-indigo hover:bg-cyber-indigo/80 px-6 py-2.5 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50"
            >
              Verify ID
            </button>
          </form>

          <div className="flex items-center gap-4 py-2">
            <div className="h-[1px] flex-1 bg-cyber-border" />
            <span className="text-xs text-gray-500 font-mono">OR</span>
            <div className="h-[1px] flex-1 bg-cyber-border" />
          </div>

          {/* File Dropzone */}
          <div className="border border-dashed border-cyber-border rounded-xl p-8 flex flex-col items-center justify-center gap-3 bg-white/[0.01] hover:bg-white/[0.02] transition-colors relative cursor-pointer group">
            <input
              type="file"
              accept=".pdf"
              onChange={handleFileChange}
              className="absolute inset-0 opacity-0 cursor-pointer"
              disabled={scanning}
            />
            <FileUp className="w-10 h-10 text-cyber-indigo group-hover:scale-110 transition-transform duration-300" />
            <div className="text-center">
              <p className="text-sm font-semibold">Drag & Drop Degree PDF</p>
              <p className="text-xs text-gray-500 mt-1">Accepts signed university diplomas up to 10MB</p>
            </div>
            {file && <span className="text-xs text-cyber-emerald font-mono">Selected: {file.name}</span>}
          </div>
        </div>

        {/* Diagnostic Results Panel */}
        <div className="cyber-panel p-5 flex flex-col gap-4 min-h-[350px] relative justify-center">
          <AnimatePresence mode="wait">
            {scanning ? (
              // Scanning State
              <motion.div
                key="scanning"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 flex flex-col items-center justify-center text-center gap-4"
              >
                <Loader2 className="w-10 h-10 text-cyber-indigo animate-spin" />
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-bold text-cyber-indigo cyber-console-text">FORENSIC ANALYSIS SCAN</span>
                  <span className="text-xs text-gray-400 font-mono italic animate-pulse">{scanSteps[scanStep]}</span>
                </div>
              </motion.div>
            ) : result ? (
              // Results State
              <motion.div
                key="results"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 flex flex-col gap-4 text-xs"
              >
                <div className="flex items-center gap-2 border-b border-cyber-border pb-3">
                  {result.verdict === "VERIFIED" ? (
                    <ShieldCheck className="w-5 h-5 text-cyber-emerald" />
                  ) : (
                    <ShieldAlert className="w-5 h-5 text-cyber-crimson" />
                  )}
                  <h2 className="font-semibold text-sm">VERIFICATION VERDICT</h2>
                </div>

                <div className="flex justify-between items-center bg-white/5 p-3 rounded-lg border border-cyber-border">
                  <span className="text-gray-400">VERDICT STATUS:</span>
                  <span className={`font-bold px-2 py-0.5 rounded text-[10px] ${
                    result.verdict === "VERIFIED" 
                      ? "bg-cyber-emerald/10 text-cyber-emerald border border-cyber-emerald/30"
                      : "bg-cyber-crimson/10 text-cyber-crimson border border-cyber-crimson/30"
                  }`}>
                    {result.verdict}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  <div className="bg-white/5 p-2.5 rounded-lg border border-cyber-border flex flex-col gap-0.5">
                    <span className="text-[10px] text-gray-400">RISK INDEX</span>
                    <span className={`font-mono font-bold text-base ${result.riskScore > 0 ? "text-cyber-crimson" : "text-cyber-emerald"}`}>
                      {(result.riskScore * 100).toFixed(0)}%
                    </span>
                  </div>
                  <div className="bg-white/5 p-2.5 rounded-lg border border-cyber-border flex flex-col gap-0.5">
                    <span className="text-[10px] text-gray-400">CONFIDENCE</span>
                    <span className="font-mono font-bold text-base text-cyber-indigo">
                      {(result.confidence * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-1 bg-white/5 p-3 rounded-lg border border-cyber-border">
                  <span className="text-[10px] text-gray-400">ISSUER AUTHORITY</span>
                  <span className="font-semibold text-gray-200">{result.issuer}</span>
                </div>

                <div className="flex flex-col gap-1.5 bg-white/5 p-3 rounded-lg border border-cyber-border">
                  <span className="text-[10px] text-gray-400">EXPLAINABLE AI OUTPUT (XAI)</span>
                  <p className="text-[10px] leading-relaxed text-gray-300 font-mono">{result.explanation}</p>
                </div>
              </motion.div>
            ) : (
              // Empty State
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 flex flex-col items-center justify-center text-center gap-3 text-gray-500"
              >
                <ShieldCheck className="w-10 h-10 text-cyber-border" />
                <div className="text-xs">
                  <p className="font-semibold text-gray-400">Awaiting Ingestion...</p>
                  <p className="mt-1 text-[10px]">Provide a credential ID or upload a PDF to run analysis.</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
