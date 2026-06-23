"use client";

import { useState } from "react";
import { useDashboardStore, BlockNode } from "@/store/useDashboardStore";
import { TrustGraph } from "@/components/three/TrustGraph";
import { Database, Info } from "lucide-react";

export default function ExplorerPage() {
  const { blocks } = useDashboardStore();
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>("10472");

  const selectedBlock = blocks.find((b) => b.id === selectedBlockId);

  const handleNodeClick = (id: string) => {
    setSelectedBlockId(id);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-wide">3D TRUST GRAPH EXPLORER</h1>
        <p className="text-xs text-gray-400 cyber-console-text">INTERACTIVE WEBGL LEDGER ANCHOR VISUALIZATION</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* R3F WebGL Trust Graph Canvas Panel */}
        <div className="cyber-panel overflow-hidden lg:col-span-2 relative h-[500px]">
          <div className="absolute top-4 left-4 z-10 flex items-center gap-2 bg-[#020208]/75 border border-cyber-border px-3 py-1.5 rounded-lg text-xs cyber-console-text">
            <Database className="w-4 h-4 text-cyber-indigo" />
            <span>FABRIC LEDGER VISUALIZATION ACTIVE</span>
          </div>
          
          <TrustGraph blocks={blocks} onNodeClick={handleNodeClick} />
        </div>

        {/* Selected Block Info Panel */}
        <div className="cyber-panel p-5 flex flex-col gap-4 h-[500px] overflow-y-auto">
          <div className="flex items-center gap-2 border-b border-cyber-border pb-3">
            <Info className="w-5 h-5 text-cyber-indigo" />
            <h2 className="font-semibold text-sm">BLOCK METADATA</h2>
          </div>

          {selectedBlock ? (
            <div className="flex flex-col gap-4 text-xs">
              <div className="flex flex-col gap-1">
                <span className="text-gray-400">BLOCK HEIGHT</span>
                <span className="text-lg font-bold cyber-console-text text-cyber-emerald">
                  #{selectedBlock.id}
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <span className="text-gray-400">COMMITMENT HASH</span>
                <span className="font-mono bg-white/5 p-2 rounded text-[10px] break-all border border-cyber-border text-cyber-indigo">
                  {selectedBlock.hash}
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <span className="text-gray-400">ISSUING MSP AUTHORITY</span>
                <span className="font-semibold">{selectedBlock.mspId}</span>
              </div>

              <div className="flex flex-col gap-1">
                <span className="text-gray-400">LEDGER TIMESTAMP</span>
                <span className="font-mono text-gray-300 text-[10px]">{selectedBlock.timestamp}</span>
              </div>

              <div className="flex flex-col gap-1.5 border-t border-cyber-border pt-3">
                <span className="text-gray-400">ENDORSEMENT AUDIT TRAIL</span>
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between p-1.5 bg-cyber-emerald/5 border border-cyber-emerald/20 rounded text-[10px]">
                    <span className="text-cyber-emerald">PlatformMSP</span>
                    <span className="text-gray-400 font-mono">SIGNED</span>
                  </div>
                  <div className="flex justify-between p-1.5 bg-cyber-emerald/5 border border-cyber-emerald/20 rounded text-[10px]">
                    <span className="text-cyber-emerald">{selectedBlock.mspId}</span>
                    <span className="text-gray-400 font-mono">SIGNED</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-center text-gray-500 text-xs">
              Select a 3D blockchain node to load metadata.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
