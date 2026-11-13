import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';

function RotatingCubes() {
  const groupRef = useRef();

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    groupRef.current.rotation.x = t * 0.3;
    groupRef.current.rotation.y = t * 0.4;
  });

  return (
    <group ref={groupRef}>
      {/* Outer Glowing Wireframe Torus */}
      <mesh>
        <torusGeometry args={[2.2, 0.1, 16, 100]} />
        <meshStandardMaterial color="#00f3ff" emissive="#00f3ff" emissiveIntensity={0.8} wireframe />
      </mesh>
      {/* Inner Rotating Octahedron */}
      <mesh rotation={[0.5, 0.5, 0]}>
        <octahedronGeometry args={[1.3, 0]} />
        <meshStandardMaterial color="#b000ff" emissive="#8000ff" emissiveIntensity={0.6} wireframe />
      </mesh>

      {/* Core Floating Node Sphere */}
      <mesh>
        <sphereGeometry args={[0.5, 32, 32]} />
        <meshStandardMaterial color="#00ffff" emissive="#00ffff" roughness={0.1} metalness={0.9} />
      </mesh>
    </group>
  );
}

export default function CampusCore3D() {
  return (
    <div className="w-full h-64 relative rounded-2xl overflow-hidden border border-cyan-500/30 bg-gradient-to-b from-[#0b0f19]/80 to-[#121826]/90 backdrop-blur-xl shadow-[0_0_30px_rgba(0,243,255,0.15)]">
      <div className="absolute top-4 left-4 z-10 pointer-events-none">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping"></span>
          <h2 className="text-xs font-mono tracking-widest text-cyan-400 uppercase">System Core // 3D Live Telemetry</h2>
        </div>
        <p className="text-sm font-semibold text-slate-200 mt-1">Smart Campus OS Neural Mesh</p>
      </div>

      <Canvas camera={{ position: [0, 0, 5] }}>
        <ambientLight intensity={1.5} />
        <pointLight position={[10, 10, 10]} intensity={3} color="#00f3ff" />
        <pointLight position={[-10, -10, -10]} intensity={2} color="#b000ff" />
        <RotatingCubes />
      </Canvas>
    </div>
  );
}