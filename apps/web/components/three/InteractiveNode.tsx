"use client";

import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";

interface InteractiveNodeProps {
  position: [number, number, number];
  id: string;
  label: string;
  status: "ACTIVE" | "TAMPERED" | "REVOKED";
  onClick: (id: string) => void;
}

export const InteractiveNode = ({ position, id, label, status, onClick }: InteractiveNodeProps) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  // Set colors based on status
  const getColor = () => {
    switch (status) {
      case "ACTIVE":
        return "#10b981"; // Neon Cyber Emerald Green
      case "TAMPERED":
        return "#f43f5e"; // Crimson Red
      case "REVOKED":
        return "#f59e0b"; // Console Amber
      default:
        return "#6366f1"; // Indigo
    }
  };

  const targetScale = hovered ? 1.4 : 1.0;
  const targetEmissive = hovered ? 1.8 : 0.6;

  // Frame animation loop
  useFrame(() => {
    if (meshRef.current) {
      // Slow constant rotation
      meshRef.current.rotation.y += 0.01;
      meshRef.current.rotation.x += 0.005;

      // Smoothly interpolate scale (lerp)
      meshRef.current.scale.x = THREE.MathUtils.lerp(meshRef.current.scale.x, targetScale, 0.15);
      meshRef.current.scale.y = THREE.MathUtils.lerp(meshRef.current.scale.y, targetScale, 0.15);
      meshRef.current.scale.z = THREE.MathUtils.lerp(meshRef.current.scale.z, targetScale, 0.15);

      // Smoothly interpolate emissive intensity
      if (meshRef.current.material) {
        const material = meshRef.current.material as THREE.MeshStandardMaterial;
        material.emissiveIntensity = THREE.MathUtils.lerp(material.emissiveIntensity, targetEmissive, 0.15);
      }
    }
  });

  return (
    <mesh
      ref={meshRef}
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "default";
      }}
      onClick={(e) => {
        e.stopPropagation();
        onClick(id);
      }}
    >
      <octahedronGeometry args={[0.4, 0]} />
      <meshStandardMaterial
        color={getColor()}
        roughness={0.1}
        metalness={0.9}
        emissive={new THREE.Color(getColor())}
        emissiveIntensity={0.6}
      />
      
      {/* Interactive label floating above node */}
      <Html distanceFactor={10} position={[0, 0.6, 0]}>
        <div className="bg-[#0b0c15] border border-cyber-border text-white px-2 py-1.5 rounded-lg text-xs cyber-console-text shadow-neon pointer-events-none whitespace-nowrap bg-opacity-90">
          <span className="text-cyber-emerald font-bold">{label}</span>
          <div className="text-[10px] text-gray-400">ID: {id}</div>
        </div>
      </Html>
    </mesh>
  );
};
