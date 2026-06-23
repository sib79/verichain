"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Mail, Landmark, UserPlus } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [org, setOrg] = useState("");
  const [mspId, setMspId] = useState("MITMSP");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    setTimeout(() => {
      setIsLoading(false);
      router.push("/login");
    }, 1500);
  };

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-sm font-bold text-gray-200">PORTAL ACCESS REGISTER</h2>
        <p className="text-[10px] text-gray-500">Register new university registrar admin</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-xs">
        <div className="flex flex-col gap-1.5">
          <label className="text-gray-400 font-semibold">EMAIL ADDR</label>
          <div className="flex items-center gap-2 bg-white/5 border border-cyber-border px-3 py-2 rounded-lg">
            <Mail className="w-4 h-4 text-gray-500" />
            <input
              type="email"
              required
              placeholder="registrar@mit.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-transparent border-none focus:outline-none flex-1"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-gray-400 font-semibold">ORGANIZATION AUTHORITY</label>
          <div className="flex items-center gap-2 bg-white/5 border border-cyber-border px-3 py-2 rounded-lg">
            <Landmark className="w-4 h-4 text-gray-500" />
            <input
              type="text"
              required
              placeholder="e.g. Massachusetts Institute of Technology"
              value={org}
              onChange={(e) => setOrg(e.target.value)}
              className="bg-transparent border-none focus:outline-none flex-1"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-gray-400 font-semibold">TARGET MSP IDENTITY</label>
          <div className="flex items-center gap-2 bg-white/5 border border-cyber-border px-3 py-2 rounded-lg">
            <Landmark className="w-4 h-4 text-gray-500" />
            <select
              value={mspId}
              onChange={(e) => setMspId(e.target.value)}
              className="bg-transparent border-none focus:outline-none flex-1 text-gray-300"
            >
              <option value="MITMSP">MITMSP (Massachusetts Inst. Tech)</option>
              <option value="StanfordMSP">StanfordMSP (Stanford University)</option>
              <option value="PlatformMSP">PlatformMSP (Auditing Peer)</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="bg-cyber-indigo hover:bg-cyber-indigo/80 text-white font-semibold py-2.5 rounded-lg transition-colors mt-2 disabled:opacity-50"
        >
          {isLoading ? "SUBMITTING PROOF KEYS..." : "REGISTER FOR ACCESS"}
        </button>
      </form>

      <div className="flex justify-between items-center text-[10px] text-gray-500 border-t border-cyber-border pt-4 mt-2">
        <span>Already registered? <Link href="/login" className="text-cyber-indigo hover:underline">Sign In</Link></span>
        <Link href="/" className="hover:underline">Home</Link>
      </div>
    </div>
  );
}
