import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment, Lightformer, Line, MeshReflectorMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { useSimulation } from '../../engine/useSimulation';
import { DataFlowCurve } from './DataFlowCurve';

interface BloodDropCore3DProps {
  scrollProgress: number;
}

const HOLO_CUBES: {
  pos: [number, number, number];
  size: number;
  color: string;
}[] = [
  { pos: [-2.35, 1.48, 0.35], size: 0.4, color: '#42A5FF' },
  { pos: [2.45, 1.32, -0.3], size: 0.44, color: '#873CFF' },
  { pos: [-2.65, -0.38, 0.85], size: 0.34, color: '#FF1744' },
  { pos: [2.55, -0.32, 0.8], size: 0.54, color: '#42A5FF' },
  { pos: [0.0, 2.25, -1.3], size: 0.32, color: '#873CFF' },
];

export const BloodDropCore3D: React.FC<BloodDropCore3DProps> = ({ scrollProgress }) => {
  const { quality, reducedMotion, themeVariant } = useSimulation();

  const rootRef = useRef<THREE.Group>(null);
  const dropRef = useRef<THREE.Group>(null);
  const innerCoreRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Group>(null);
  const ring2Ref = useRef<THREE.Group>(null);
  const ring3Ref = useRef<THREE.Group>(null);
  const cubesGroupRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.InstancedMesh>(null);

  // Sculpted faceted crimson blood-drop geometry via LatheGeometry (10 crisp crystal facets)
  const dropGeometry = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    const steps = 18;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const y = (t - 0.4) * 2.5;
      const r = Math.sin(Math.pow(t, 0.72) * Math.PI) * Math.pow(1 - t * 0.76, 0.58) * 1.15;
      pts.push(new THREE.Vector2(Math.max(0.001, r), y));
    }
    const lathe = new THREE.LatheGeometry(pts, 10);
    const faceted = lathe.toNonIndexed();
    faceted.computeVertexNormals();
    lathe.dispose();
    return faceted;
  }, []);

  useEffect(() => {
    return () => {
      dropGeometry.dispose();
    };
  }, [dropGeometry]);

  const particleCount = quality === 'high' ? 120 : quality === 'balanced' ? 68 : 32;
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particleSeeds = useMemo(() => {
    return Array.from({ length: particleCount }, (_, i) => {
      const a = (i / particleCount) * Math.PI * 2;
      const r = 1.9 + ((i * 17) % 12) * 0.25;
      const y = (((i * 23) % 14) - 6) * 0.32;
      return { angle: a, radius: r, y, speed: 0.14 + (i % 5) * 0.04, scale: 0.018 + (i % 3) * 0.009 };
    });
  }, [particleCount]);

  useEffect(() => {
    if (!particlesRef.current) return;
    const cRed = new THREE.Color('#FF1744');
    const cViolet = new THREE.Color('#873CFF');
    const cBlue = new THREE.Color('#42A5FF');
    for (let i = 0; i < particleSeeds.length; i++) {
      particlesRef.current.setColorAt(i, i % 3 === 0 ? cRed : i % 2 === 0 ? cBlue : cViolet);
    }
    if (particlesRef.current.instanceColor) particlesRef.current.instanceColor.needsUpdate = true;
  }, [particleSeeds]);

  useFrame(({ clock, pointer }) => {
    const t = reducedMotion ? 0 : clock.getElapsedTime();

    if (rootRef.current) {
      const targetRotY = pointer.x * 0.22 + scrollProgress * 0.55;
      const targetRotX = -pointer.y * 0.11 + scrollProgress * 0.14;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetRotY, 0.055);
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetRotX, 0.055);
      rootRef.current.position.y = THREE.MathUtils.lerp(
        rootRef.current.position.y,
        0.1 - scrollProgress * 0.75,
        0.06
      );
    }

    if (!reducedMotion) {
      if (dropRef.current) {
        dropRef.current.rotation.y = t * 0.24;
        dropRef.current.position.y = 0.55 + Math.sin(t * 1.4) * 0.08;
      }
      if (innerCoreRef.current) {
        const pulse = 1 + Math.sin(t * 2.4) * 0.07;
        innerCoreRef.current.scale.setScalar(pulse);
      }
      if (ring1Ref.current) ring1Ref.current.rotation.z = t * 0.22;
      if (ring2Ref.current) ring2Ref.current.rotation.z = -t * 0.18;
      if (ring3Ref.current) ring3Ref.current.rotation.y = t * 0.14;

      if (cubesGroupRef.current) {
        cubesGroupRef.current.children.forEach((child, idx) => {
          child.rotation.x = t * 0.32 + idx;
          child.rotation.y = t * 0.42 + idx;
          child.position.y = HOLO_CUBES[idx].pos[1] + Math.sin(t * 1.2 + idx * 1.3) * 0.12;
        });
      }

      if (particlesRef.current) {
        for (let i = 0; i < particleSeeds.length; i++) {
          const p = particleSeeds[i];
          const a = p.angle + t * p.speed;
          dummy.position.set(
            Math.cos(a) * p.radius,
            p.y + Math.sin(t * 0.9 + i) * 0.14,
            Math.sin(a) * p.radius * 0.8
          );
          dummy.scale.setScalar(p.scale);
          dummy.updateMatrix();
          particlesRef.current.setMatrixAt(i, dummy.matrix);
        }
        particlesRef.current.instanceMatrix.needsUpdate = true;
      }
    }
  });

  const thinRingPts = useMemo(() => {
    const pts: [number, number, number][] = [];
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      pts.push([Math.cos(a) * 2.45, Math.sin(a) * 2.45, 0]);
    }
    return pts;
  }, []);

  return (
    <>
      {/* Procedural Studio IBL Environment for Realistic Chrome & Crystal Reflections */}
      <Environment resolution={256} frames={1}>
        <group rotation={[-Math.PI / 3, 0, 1]}>
          <Lightformer
            form="rect"
            intensity={3.4}
            color="#ffffff"
            scale={[10, 2.5, 1]}
            position={[0, 5, -4]}
          />
          <Lightformer
            form="rect"
            intensity={2.4}
            color="#93c5fd"
            scale={[8, 2, 1]}
            position={[-6, 2, 2]}
          />
          <Lightformer
            form="rect"
            intensity={2.8}
            color="#FF1744"
            scale={[6, 2, 1]}
            position={[4, -2, 3]}
          />
          <Lightformer
            form="ring"
            intensity={2.2}
            color="#873CFF"
            scale={[5, 5, 1]}
            position={[5, 4, -5]}
          />
        </group>
      </Environment>

      {/* Studio Lighting Rig */}
      <ambientLight intensity={themeVariant === 'graphite' ? 0.5 : 0.35} color="#e2e8f0" />
      <directionalLight position={[4, 9, 6]} intensity={2.4} color="#ffffff" />
      <directionalLight position={[-6, 4, -4]} intensity={1.8} color="#42A5FF" />
      <pointLight position={[0, 0.9, 2.2]} intensity={3.2} color="#FF1744" distance={14} />
      <pointLight position={[0, -1.1, 0.8]} intensity={3.0} color="#FF1744" distance={8} />
      <pointLight position={[-3.5, 2.2, -2]} intensity={1.6} color="#873CFF" distance={14} />

      <group ref={rootRef} position={[0, 0.1, 0]}>
        {/* Sculpted Faceted Crimson BLOOD Crystal Core */}
        <group ref={dropRef} position={[0, 0.55, 0]}>
          <mesh geometry={dropGeometry}>
            <meshPhysicalMaterial
              color="#FF1744"
              emissive="#b80028"
              emissiveIntensity={0.65}
              metalness={0.18}
              roughness={0.09}
              clearcoat={1}
              clearcoatRoughness={0.05}
              iridescence={0.35}
              envMapIntensity={2.2}
              transparent
              opacity={0.94}
            />
          </mesh>
          {/* Crisp Crystalline Facet Edges */}
          <mesh geometry={dropGeometry} scale={1.003}>
            <meshBasicMaterial color="#ff8fa3" wireframe transparent opacity={0.28} />
          </mesh>
          {/* Inner Hot Luminous Core */}
          <mesh ref={innerCoreRef} position={[0, -0.25, 0]}>
            <octahedronGeometry args={[0.42, 1]} />
            <meshBasicMaterial color="#ff6b8b" transparent opacity={0.9} toneMapped={false} />
          </mesh>
        </group>

        {/* Sleek Brushed Metallic Containment Pedestal + Crimson Core Reflection */}
        <group position={[0, -1.45, 0]}>
          {/* Top Glowing Crimson Surface Disc */}
          <mesh position={[0, 0.215, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[1.18, 48]} />
            <meshBasicMaterial color="#ff2a55" transparent opacity={0.42} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0.15, 0]}>
            <cylinderGeometry args={[1.38, 1.55, 0.12, 64]} />
            <meshStandardMaterial
              color="#1e2433"
              metalness={0.92}
              roughness={0.16}
              envMapIntensity={2}
            />
          </mesh>
          <mesh position={[0, 0.05, 0]}>
            <cylinderGeometry args={[1.95, 2.22, 0.1, 64]} />
            <meshStandardMaterial
              color="#111520"
              metalness={0.9}
              roughness={0.22}
              envMapIntensity={1.8}
            />
          </mesh>
          <mesh position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.32, 0.024, 14, 72]} />
            <meshBasicMaterial color="#FF1744" transparent opacity={0.92} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0.11, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.9, 0.018, 14, 72]} />
            <meshBasicMaterial color="#94a3b8" transparent opacity={0.55} />
          </mesh>
        </group>

        {/* Brushed Chrome Metallic Orbital Rings */}
        <group ref={ring1Ref} position={[0, 0.3, 0]} rotation={[Math.PI / 2.65, 0.3, 0]}>
          <mesh>
            <torusGeometry args={[2.08, 0.036, 18, 96]} />
            <meshStandardMaterial
              color="#e2e8f0"
              metalness={0.96}
              roughness={0.11}
              envMapIntensity={2.5}
            />
          </mesh>
          <mesh position={[2.08, 0, 0]}>
            <sphereGeometry args={[0.075, 14, 14]} />
            <meshBasicMaterial color="#FF1744" toneMapped={false} />
          </mesh>
        </group>

        <group ref={ring2Ref} position={[0, 0.3, 0]} rotation={[-Math.PI / 2.45, -0.35, 0.28]}>
          <mesh>
            <torusGeometry args={[2.46, 0.026, 18, 96]} />
            <meshStandardMaterial
              color="#cbd5e1"
              metalness={0.94}
              roughness={0.14}
              envMapIntensity={2.3}
            />
          </mesh>
          <mesh position={[-2.46, 0, 0]}>
            <sphereGeometry args={[0.068, 14, 14]} />
            <meshBasicMaterial color="#42A5FF" toneMapped={false} />
          </mesh>
        </group>

        <group ref={ring3Ref} position={[0, 0.3, 0]} rotation={[Math.PI / 2.1, 0.08, 0]}>
          <Line points={thinRingPts} color="#873CFF" lineWidth={1.2} transparent opacity={0.52} />
        </group>

        {/* Sweeping Background Chrome Monolith Arch */}
        <mesh position={[0.4, 0.4, -4.4]} rotation={[0.1, -0.25, -0.4]}>
          <torusGeometry args={[4.4, 0.12, 16, 96, Math.PI * 1.1]} />
          <meshStandardMaterial
            color="#475569"
            metalness={0.95}
            roughness={0.18}
            envMapIntensity={2.1}
          />
        </mesh>

        {/* Floating Holographic Memory Cubes */}
        <group ref={cubesGroupRef}>
          {HOLO_CUBES.map((cube, idx) => (
            <group key={idx} position={cube.pos}>
              <mesh>
                <boxGeometry args={[cube.size, cube.size, cube.size]} />
                <meshPhysicalMaterial
                  color={cube.color}
                  emissive={cube.color}
                  emissiveIntensity={0.55}
                  transparent
                  opacity={0.34}
                  roughness={0.08}
                  metalness={0.15}
                  clearcoat={1}
                  envMapIntensity={2}
                />
              </mesh>
              <mesh>
                <boxGeometry args={[cube.size * 1.015, cube.size * 1.015, cube.size * 1.015]} />
                <meshBasicMaterial color="#e2e8f0" wireframe transparent opacity={0.55} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Thin Luminous Connections */}
        {HOLO_CUBES.slice(0, 4).map((cube, idx) => (
          <DataFlowCurve
            key={idx}
            start={[0, 0.35, 0]}
            end={cube.pos}
            color={cube.color}
            showPacket
            packetColor={idx % 2 === 0 ? '#42A5FF' : '#FF1744'}
            arcHeight={0.35}
            speed={0.45 + idx * 0.08}
          />
        ))}

        {/* Instanced Ambient Data Particles */}
        <instancedMesh ref={particlesRef} args={[undefined, undefined, particleCount]}>
          <octahedronGeometry args={[1, 0]} />
          <meshBasicMaterial toneMapped={false} transparent opacity={0.78} />
        </instancedMesh>
      </group>

      {/* Reflective Dark Obsidian Horizon Studio Floor */}
      <mesh position={[0, -1.62, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[18, 64]} />
        {quality === 'high' ? (
          <MeshReflectorMaterial
            blur={[300, 80]}
            resolution={512}
            mixBlur={1}
            mixStrength={22}
            roughness={0.45}
            depthScale={1.1}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            color="#070910"
            metalness={0.75}
            mirror={0.45}
          />
        ) : (
          <meshStandardMaterial color="#070910" metalness={0.7} roughness={0.35} />
        )}
      </mesh>
    </>
  );
};
