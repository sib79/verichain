"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";

export default function MfaPage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length < 6) return;
    setIsLoading(true);
    
    setTimeout(() => {
      setIsLoading(false);
      router.push("/dashboard");
    }, 1000);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col items-center gap-2 text-center">
        <div className="p-3 bg-cyber-indigo/10 border border-cyber-indigo/30 rounded-full text-cyber-indigo shadow-neon">
          <ShieldCheck className="w-6 h-6 animate-pulse" />
        </div>
        <div>
          <h2 className="text-sm font-bold text-gray-200">MFA CHALLENGE REQUIRED</h2>
          <p className="text-[10px] text-gray-500">Provide 6-digit authenticator passkey</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-xs">
        <div className="flex flex-col gap-1.5 items-center">
          <input
            type="text"
            maxLength={6}
            required
            placeholder="000000"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            className="bg-white/5 border border-cyber-border rounded-lg text-center tracking-[12px] font-mono text-lg font-bold w-full py-2.5 focus:outline-none focus:border-cyber-indigo transition-colors"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading || code.length < 6}
          className="bg-cyber-indigo hover:bg-cyber-indigo/80 text-white font-semibold py-2.5 rounded-lg transition-colors disabled:opacity-50"
        >
          {isLoading ? "VERIFYING CHALLENGE..." : "VERIFY & DECODE ACCESS"}
        </button>
      </form>
    </div>
  );
}
