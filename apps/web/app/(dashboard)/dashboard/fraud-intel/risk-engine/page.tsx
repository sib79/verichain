"use client";

import Link from "next/link";
import { ArrowLeft, Cpu, Settings } from "lucide-react";
import { useState } from "react";

export default function RiskEnginePage() {
  const [duplicateWeight, setDuplicateWeight] = useState(40);
  const [metadataWeight, setMetadataWeight] = useState(35);
  const [universityWeight, setUniversityWeight] = useState(25);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/dashboard/fraud-intel" className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors cyber-console-text">
          <ArrowLeft className="w-4 h-4" />
          <span>BACK TO INTELLIGENCE OVERVIEW</span>
        </Link>
      </div>

      <div>
        <h1 className="text-2xl font-bold tracking-wide">RISK ENGINE CONFIGURATOR</h1>
        <p className="text-xs text-gray-400 cyber-console-text">ADJUST COGNITIVE THREAT WEIGHTS AND SCORING ALGORITHMS</p>
      </div>

      <div className="cyber-panel p-5 flex flex-col gap-4">
        <h2 className="font-semibold text-sm border-b border-cyber-border pb-3 flex items-center gap-2">
          <Settings className="w-5 h-5 text-cyber-indigo" />
          <span>ALGORITHM EVALUATION PARAMETERS</span>
        </h2>

        <div className="flex flex-col gap-6 text-xs mt-2">
          
          <div className="flex flex-col gap-2">
            <div className="flex justify-between font-semibold">
              <span className="text-gray-300">Duplicate Degree ID Collision Weight</span>
              <span className="text-cyber-indigo font-mono font-bold">{duplicateWeight}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={duplicateWeight}
              onChange={(e) => setDuplicateWeight(parseInt(e.target.value))}
              className="w-full accent-cyber-indigo bg-white/10 rounded-lg appearance-none h-1.5 cursor-pointer"
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex justify-between font-semibold">
              <span className="text-gray-300">Visual layout PDF Tampering Weight</span>
              <span className="text-cyber-indigo font-mono font-bold">{metadataWeight}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={metadataWeight}
              onChange={(e) => setMetadataWeight(parseInt(e.target.value))}
              className="w-full accent-cyber-indigo bg-white/10 rounded-lg appearance-none h-1.5 cursor-pointer"
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex justify-between font-semibold">
              <span className="text-gray-300">Unapproved Registrar Domain Warning Weight</span>
              <span className="text-cyber-indigo font-mono font-bold">{universityWeight}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={universityWeight}
              onChange={(e) => setUniversityWeight(parseInt(e.target.value))}
              className="w-full accent-cyber-indigo bg-white/10 rounded-lg appearance-none h-1.5 cursor-pointer"
            />
          </div>

          <button className="bg-cyber-indigo hover:bg-cyber-indigo/80 text-white font-semibold py-3 rounded-lg transition-colors mt-2">
            COMMIT WEIGHT MODIFICATIONS
          </button>

        </div>
      </div>
    </div>
  );
}
