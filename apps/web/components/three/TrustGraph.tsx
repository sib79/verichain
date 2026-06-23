"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls, Line } from "@react-three/drei";
import { InteractiveNode } from "./InteractiveNode";
import { BlockNode } from "../../store/useDashboardStore";

interface TrustGraphProps {
  blocks: BlockNode[];
  onNodeClick: (id: string) => void;
}

export const TrustGraph = ({ blocks, onNodeClick }: TrustGraphProps) => {
  // Sort blocks chronologically to draw connection lines
  const sortedBlocks = [...blocks].sort((a, b) => parseInt(a.id) - parseInt(b.id));

  // Determine line coordinates
  const linePoints: [number, number, number][] = sortedBlocks.map(
    (b) => b.position || [0, 0, 0]
  );

  return (
    <div className="w-full h-full relative" style={{ minHeight: "350px" }}>
      <Canvas
        camera={{ position: [0, 2, 6], fov: 60 }}
        style={{ background: "#020208" }}
      >
        <ambientLight intensity={0.4} />
        <pointLight position={[10, 10, 10]} intensity={1.5} />
        <directionalLight position={[-5, 5, -5]} intensity={0.8} />

        {/* Dynamic connection line between blocks (animated flow indicator) */}
        {linePoints.length > 1 && (
          <Line
            points={linePoints}
            color="#6366f1" // Neon Indigo
            lineWidth={2}
            dashed={false}
          />
        )}

        {/* Render interactive 3D nodes */}
        {blocks.map((block) => (
          <InteractiveNode
            key={block.id}
            position={block.position || [0, 0, 0]}
            id={block.id}
            label={block.mspId}
            status={
              block.id === "10471"
                ? "TAMPERED"
                : block.id === "10473"
                ? "REVOKED"
                : "ACTIVE"
            }
            onClick={onNodeClick}
          />
        ))}

        <OrbitControls
          enableZoom={true}
          enablePan={true}
          maxDistance={15}
          minDistance={2}
        />
      </Canvas>
      
      {/* Dynamic 3D Telemetry legend overlay */}
      <div className="absolute bottom-4 left-4 flex flex-col gap-2 p-3 bg-black/60 border border-cyber-border rounded-lg text-[10px] cyber-console-text text-gray-300">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-cyber-emerald shadow-emerald" />
          <span>ACTIVE / VERIFIED</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-cyber-crimson shadow-crimson" />
          <span>TAMPERED ALIGNMENT</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-cyber-amber shadow-amber" />
          <span>REVOKED ON-CHAIN</span>
        </div>
      </div>
    </div>
  );
};
