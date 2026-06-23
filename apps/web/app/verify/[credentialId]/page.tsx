import { ShieldCheck, ShieldAlert, Calendar, Award, Database, FileText } from "lucide-react";
import Link from "next/link";

interface PageProps {
  params: Promise<{
    credentialId: string;
  }>;
}

export default async function PublicVerifyPage({ params }: PageProps) {
  const { credentialId } = await params;
  const isTampered = credentialId.includes("tampered") || credentialId.includes("002");

  const credential = {
    id: credentialId,
    student: isTampered ? "John Doe" : "Aanya Patel",
    degree: isTampered ? "Bachelor of Arts in History" : "Bachelor of Science in Computer Science",
    institution: isTampered ? "Stanford University (StanfordMSP)" : "Massachusetts Institute of Technology (MITMSP)",
    gpa: isTampered ? "3.50 (Ledger: 3.45 Hash Mismatch)" : "3.85",
    issuedAt: "2026-05-30T14:02:11Z",
    status: isTampered ? "TAMPERED" : "VERIFIED",
    ledgerBlock: isTampered ? "10471" : "10472",
    txHash: isTampered 
      ? "sha256:6e6836b378495e4148afc8b9079b949f7852073b225df3901890ebdbbe952332"
      : "sha256:3a7bd3e2360a4f526c8b9079b949f7852073b225df3901890ebdbbe952332"
  };

  return (
    <div className="min-h-screen bg-[#020208] text-white flex flex-col justify-between relative font-sans">
      {/* Background patterns */}
      <div className="absolute inset-0 bg-[radial-gradient(rgba(99,102,241,0.015)_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />

      {/* Header telemetry ribbon */}
      <header className="flex justify-between items-center px-8 py-5 border-b border-cyber-border bg-[#03040c] z-10 shrink-0">
        <div className="flex items-center gap-2">
          <Award className="w-6 h-6 text-cyber-indigo shadow-neon animate-pulse" />
          <span className="font-bold text-sm tracking-widest cyber-console-text text-cyber-indigo">
            VERICHAIN AI PUBLIC VALIDATION
          </span>
        </div>
        <Link href="/dashboard" className="text-xs hover:text-cyber-indigo transition-colors border border-cyber-border bg-white/5 px-3 py-1.5 rounded-lg cyber-console-text">
          BACK TO HUB
        </Link>
      </header>

      {/* Inner layout */}
      <main className="flex-1 flex items-center justify-center p-6 relative z-10">
        <div className="w-full max-w-2xl bg-cyber-panel backdrop-blur-cyber border border-cyber-border rounded-xl shadow-neon p-8 flex flex-col gap-6">
          
          {/* Status Header */}
          <div className="flex flex-col items-center text-center gap-3 pb-6 border-b border-cyber-border">
            {credential.status === "VERIFIED" ? (
              <div className="p-4 bg-cyber-emerald/10 border border-cyber-emerald/30 rounded-full shadow-emerald animate-pulse">
                <ShieldCheck className="w-12 h-12 text-cyber-emerald" />
              </div>
            ) : (
              <div className="p-4 bg-cyber-crimson/10 border border-cyber-crimson/30 rounded-full shadow-crimson animate-pulse">
                <ShieldAlert className="w-12 h-12 text-cyber-crimson" />
              </div>
            )}
            
            <div className="flex flex-col gap-1">
              <span className="text-[10px] cyber-console-text text-gray-400">LEDGER DECREE STATUS</span>
              <h2 className={`text-xl font-bold tracking-wider ${credential.status === "VERIFIED" ? "text-cyber-emerald" : "text-cyber-crimson"}`}>
                CREDENTIAL {credential.status}
              </h2>
            </div>
          </div>

          {/* Details list */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
            <div className="flex flex-col gap-1 bg-white/[0.02] border border-cyber-border p-3.5 rounded-lg">
              <span className="text-gray-400 font-semibold">STUDENT NOMINEE</span>
              <span className="text-sm font-bold text-white">{credential.student}</span>
            </div>

            <div className="flex flex-col gap-1 bg-white/[0.02] border border-cyber-border p-3.5 rounded-lg">
              <span className="text-gray-400 font-semibold">CREDENTIAL ID</span>
              <span className="text-sm font-mono text-cyber-indigo break-all">{credential.id}</span>
            </div>

            <div className="flex flex-col gap-1 bg-white/[0.02] border border-cyber-border p-3.5 rounded-lg">
              <span className="text-gray-400 font-semibold">AWARDED DEGREE</span>
              <span className="text-sm font-bold text-white">{credential.degree}</span>
            </div>

            <div className="flex flex-col gap-1 bg-white/[0.02] border border-cyber-border p-3.5 rounded-lg">
              <span className="text-gray-400 font-semibold">ISSUING AUTHORITY</span>
              <span className="text-sm font-bold text-cyber-emerald">{credential.institution}</span>
            </div>
          </div>

          {/* Security details section */}
          <div className="flex flex-col gap-3.5 border-t border-cyber-border pt-6 text-xs">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-1.5 text-gray-400">
                <Database className="w-4 h-4 text-cyber-indigo" />
                <span>LEDGER BLOCK HEIGHT:</span>
              </div>
              <span className="font-mono font-bold text-cyber-indigo">#{credential.ledgerBlock}</span>
            </div>

            <div className="flex justify-between items-center">
              <div className="flex items-center gap-1.5 text-gray-400">
                <Calendar className="w-4 h-4 text-cyber-indigo" />
                <span>LEDGER COMMIT TIMESTAMP:</span>
              </div>
              <span className="font-mono text-gray-300">{credential.issuedAt}</span>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-1.5 text-gray-400">
                <FileText className="w-4 h-4 text-cyber-indigo" />
                <span>ON-CHAIN COMMITMENT HASH:</span>
              </div>
              <span className="font-mono bg-black/60 border border-cyber-border p-2.5 rounded text-[10px] break-all text-cyber-indigo select-all">
                {credential.txHash}
              </span>
            </div>

            {credential.status !== "VERIFIED" && (
              <div className="bg-cyber-crimson/10 border border-cyber-crimson/30 text-cyber-crimson p-4 rounded-lg leading-relaxed text-[11px] font-mono mt-2">
                WARNING: visual certificate parameters or local metadata mismatch with on-chain cryptographic proof. Do not accept this credential as valid.
              </div>
            )}
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-5 border-t border-cyber-border bg-[#03040c] text-[10px] text-gray-500 cyber-console-text z-10">
        VERICHAIN AI CERTIFICATION REGISTRY. POWERED BY HYPERLEDGER FABRIC CONSENSUS.
      </footer>
    </div>
  );
}
