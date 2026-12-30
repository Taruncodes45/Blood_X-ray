import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment, Lightformer, MeshReflectorMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { useSimulation } from '../../engine/useSimulation';

export const CyberEnvironment: React.FC<{
  gridY?: number;
  showParticles?: boolean;
  showFloor?: boolean;
}> = ({ gridY = -2.2, showParticles = true, showFloor = true }) => {
  const { quality, reducedMotion, themeVariant } = useSimulation();
  const particleCount = quality === 'high' ? 120 : quality === 'balanced' ? 72 : 34;

  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const seeds = useMemo(() => {
    const arr: { x: number; y: number; z: number; speed: number; phase: number; scale: number }[] =
      [];
    for (let i = 0; i < particleCount; i++) {
      const a = Math.sin(i * 12.9898) * 43758.5453;
      const b = Math.sin(i * 78.233) * 24634.6345;
      const c = Math.sin(i * 41.123) * 19283.421;
      const rx = a - Math.floor(a);
      const ry = b - Math.floor(b);
      const rz = c - Math.floor(c);
      arr.push({
        x: (rx - 0.5) * 22,
        y: (ry - 0.15) * 9,
        z: (rz - 0.5) * 18,
        speed: 0.22 + rx * 0.4,
        phase: rz * Math.PI * 2,
        scale: 0.02 + ry * 0.028,
      });
    }
    return arr;
  }, [particleCount]);

  useEffect(() => {
    if (!meshRef.current) return;
    const colorA = new THREE.Color('#42A5FF');
    const colorB = new THREE.Color('#873CFF');
    const colorC = new THREE.Color('#FF1744');

    for (let i = 0; i < seeds.length; i++) {
      const s = seeds[i];
      dummy.position.set(s.x, s.y, s.z);
      dummy.scale.setScalar(s.scale);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
      meshRef.current.setColorAt(i, i % 4 === 0 ? colorC : i % 2 === 0 ? colorA : colorB);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  }, [seeds, dummy]);

  useFrame(({ clock }) => {
    if (!showParticles || reducedMotion || !meshRef.current) return;
    const t = clock.getElapsedTime();
    for (let i = 0; i < seeds.length; i++) {
      const s = seeds[i];
      dummy.position.set(
        s.x + Math.sin(t * s.speed + s.phase) * 0.22,
        s.y + Math.cos(t * s.speed * 0.8 + s.phase) * 0.28,
        s.z
      );
      dummy.scale.setScalar(s.scale);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <>
      {/* Procedural Studio IBL Reflections */}
      <Environment resolution={256} frames={1}>
        <group rotation={[-Math.PI / 3, 0, 1]}>
          <Lightformer
            form="rect"
            intensity={3.0}
            color="#ffffff"
            scale={[10, 2.5, 1]}
            position={[0, 5, -4]}
          />
          <Lightformer
            form="rect"
            intensity={2.2}
            color="#42A5FF"
            scale={[8, 2, 1]}
            position={[-6, 2, 2]}
          />
          <Lightformer
            form="rect"
            intensity={2.4}
            color="#FF1744"
            scale={[6, 2, 1]}
            position={[4, -2, 3]}
          />
          <Lightformer
            form="ring"
            intensity={2.0}
            color="#873CFF"
            scale={[5, 5, 1]}
            position={[5, 4, -5]}
          />
        </group>
      </Environment>

      {/* Studio Key, Rim & Accent Lighting */}
      <ambientLight intensity={themeVariant === 'graphite' ? 0.5 : 0.35} color="#dbeafe" />
      <directionalLight position={[5, 9, 6]} intensity={2.1} color="#ffffff" />
      <directionalLight position={[-6, 5, -4]} intensity={1.5} color="#42A5FF" />
      <pointLight position={[6, 6, 5]} intensity={1.4} color="#42A5FF" distance={26} />
      <pointLight position={[-6, 5, -4]} intensity={1.4} color="#873CFF" distance={26} />
      <pointLight position={[0, 2, 4]} intensity={1.8} color="#FF1744" distance={20} />

      {/* Subtle Architectural Grid */}
      <gridHelper args={[32, 32, '#1d263b', '#0b0e17']} position={[0, gridY + 0.01, 0]} />

      {/* Reflective Obsidian Floor */}
      {showFloor && (
        <mesh position={[0, gridY, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[22, 64]} />
          {quality === 'high' ? (
            <MeshReflectorMaterial
              blur={[280, 70]}
              resolution={512}
              mixBlur={1}
              mixStrength={18}
              roughness={0.48}
              depthScale={1}
              minDepthThreshold={0.4}
              maxDepthThreshold={1.4}
              color="#06080f"
              metalness={0.75}
              mirror={0.42}
            />
          ) : (
            <meshStandardMaterial color="#06080f" metalness={0.72} roughness={0.38} />
          )}
        </mesh>
      )}

      {/* Ambient Floating Data Particles */}
      {showParticles && (
        <instancedMesh ref={meshRef} args={[undefined, undefined, particleCount]}>
          <octahedronGeometry args={[1, 0]} />
          <meshBasicMaterial toneMapped={false} transparent opacity={0.68} />
        </instancedMesh>
      )}
    </>
  );
};
