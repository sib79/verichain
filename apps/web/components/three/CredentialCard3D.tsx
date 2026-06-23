"use client";

import { useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";

interface CardProps {
  student: string;
  degree: string;
  date: string;
  status: string;
}

const CardMesh = ({ student, degree, date, status }: CardProps) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  // Animate rotation & tilt on mouse move/hover
  useFrame((state) => {
    if (!meshRef.current) return;

    // Default slow rotation
    let targetRotationX = 0;
    let targetRotationY = 0;

    if (hovered) {
      // Calculate tilt based on mouse position
      targetRotationY = (state.pointer.x * Math.PI) / 8;
      targetRotationX = (-state.pointer.y * Math.PI) / 8;
    }

    meshRef.current.rotation.x = THREE.MathUtils.lerp(meshRef.current.rotation.x, targetRotationX, 0.1);
    meshRef.current.rotation.y = THREE.MathUtils.lerp(meshRef.current.rotation.y, targetRotationY, 0.1);
  });

  return (
    <mesh
      ref={meshRef}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
      scale={[1.1, 1.1, 1.1]}
    >
      {/* Rectangular flat box representation of the card */}
      <boxGeometry args={[3.4, 2.2, 0.15]} />
      <meshStandardMaterial
        color="#0a0c16"
        roughness={0.2}
        metalness={0.85}
        emissive="#4f46e5"
        emissiveIntensity={hovered ? 0.35 : 0.15}
      />

      {/* Dynamic text visual layered onto the 3D card */}
      <Html
        transform
        distanceFactor={2.4}
        position={[0, 0, 0.08]}
        className="pointer-events-none"
      >
        <div className="w-[320px] h-[200px] p-4 bg-gradient-to-br from-[#060713]/90 to-[#121635]/90 border border-cyber-border rounded-xl flex flex-col justify-between text-white font-sans select-none shadow-2xl">
          <div className="flex justify-between items-start">
            <div className="flex flex-col gap-0.5">
              <span className="text-[9px] tracking-widest text-cyber-indigo cyber-console-text font-bold">VERICHAIN DEFI WALLET</span>
              <span className="text-xs font-semibold leading-tight">{degree}</span>
            </div>
            <div className="w-5 h-5 rounded-full bg-cyber-emerald shadow-emerald animate-pulse" />
          </div>

          <div className="flex flex-col gap-0.5">
            <span className="text-[8px] text-gray-400">ISSUED TO</span>
            <span className="text-sm font-bold tracking-wide">{student}</span>
          </div>

          <div className="flex justify-between items-end border-t border-white/10 pt-2 text-[8px] font-mono text-gray-400">
            <div>
              <span>DATE: </span>
              <span className="text-white">{date}</span>
            </div>
            <div>
              <span>STATUS: </span>
              <span className="text-cyber-emerald font-bold">{status}</span>
            </div>
          </div>
        </div>
      </Html>
    </mesh>
  );
};

export const CredentialCard3D = (props: CardProps) => {
  return (
    <div className="w-full h-full relative" style={{ minHeight: "260px" }}>
      <Canvas camera={{ position: [0, 0, 4.5], fov: 45 }} style={{ background: "transparent" }}>
        <ambientLight intensity={0.6} />
        <pointLight position={[5, 5, 5]} intensity={1.2} />
        <directionalLight position={[-5, 5, -5]} intensity={0.5} />
        <CardMesh {...props} />
      </Canvas>
    </div>
  );
};
