import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSimulation } from '../../engine/useSimulation';

interface HoloNodeCrystalProps {
  position: [number, number, number];
  color: string;
  active?: boolean;
  selected?: boolean;
  dimmed?: boolean;
  shape?: 'cube' | 'crystal' | 'sphere';
  size?: number;
  onClick?: () => void;
  onHoverChange?: (hovered: boolean) => void;
}

/**
 * Reusable Apple x NVIDIA holographic glass node with inner luminous core,
 * specular outer edge wireframe, and chrome orbital ring when active/selected.
 */
export const HoloNodeCrystal: React.FC<HoloNodeCrystalProps> = ({
  position,
  color,
  active = false,
  selected = false,
  dimmed = false,
  shape = 'cube',
  size = 0.62,
  onClick,
  onHoverChange,
}) => {
  const { reducedMotion } = useSimulation();
  const groupRef = useRef<THREE.Group>(null);
  const shellRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (shellRef.current && !reducedMotion) {
      shellRef.current.rotation.y = t * (active ? 0.85 : 0.3);
      shellRef.current.position.y = Math.sin(t * 1.4 + position[0]) * 0.07;
    }
    if (groupRef.current) {
      const target = active ? 1.24 : selected ? 1.14 : 1;
      groupRef.current.scale.lerp(new THREE.Vector3(target, target, target), 0.14);
    }
    if (ringRef.current && !reducedMotion) {
      ringRef.current.rotation.z = t * 0.9;
    }
  });

  const opacity = dimmed ? 0.16 : active ? 0.72 : 0.44;
  const edgeOpacity = dimmed ? 0.15 : active ? 0.92 : 0.65;

  return (
    <group ref={groupRef} position={position}>
      <group
        ref={shellRef}
        onClick={(e) => {
          if (!onClick) return;
          e.stopPropagation();
          onClick();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHoverChange?.(true);
          if (onClick) document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          onHoverChange?.(false);
          document.body.style.cursor = 'auto';
        }}
      >
        {/* Outer Translucent Glass Shell */}
        <mesh>
          {shape === 'cube' && <boxGeometry args={[size, size, size]} />}
          {shape === 'crystal' && <octahedronGeometry args={[size * 0.65, 0]} />}
          {shape === 'sphere' && <icosahedronGeometry args={[size * 0.56, 1]} />}
          <meshPhysicalMaterial
            color={color}
            emissive={color}
            emissiveIntensity={active ? 0.85 : 0.4}
            transparent
            opacity={opacity}
            roughness={0.08}
            metalness={0.18}
            clearcoat={1}
            clearcoatRoughness={0.06}
            envMapIntensity={2.2}
          />
        </mesh>

        {/* Crisp Specular Edge Highlight */}
        <mesh scale={1.015}>
          {shape === 'cube' && <boxGeometry args={[size, size, size]} />}
          {shape === 'crystal' && <octahedronGeometry args={[size * 0.65, 0]} />}
          {shape === 'sphere' && <icosahedronGeometry args={[size * 0.56, 1]} />}
          <meshBasicMaterial
            color={active ? '#ffd1dc' : '#e2e8f0'}
            wireframe
            transparent
            opacity={edgeOpacity}
          />
        </mesh>

        {/* Inner Luminous Core */}
        {!dimmed && (
          <mesh>
            <octahedronGeometry args={[size * 0.28, 0]} />
            <meshBasicMaterial color={active ? '#ff5277' : color} toneMapped={false} />
          </mesh>
        )}
      </group>

      {/* Brushed Chrome Orbital Ring for Active or Selected Nodes */}
      {(active || selected) && (
        <mesh ref={ringRef} rotation={[Math.PI / 2.2, 0.2, 0]}>
          <torusGeometry args={[size * 0.92, 0.022, 12, 48]} />
          <meshStandardMaterial
            color={active ? '#FF1744' : '#e2e8f0'}
            metalness={0.94}
            roughness={0.14}
            envMapIntensity={2.2}
          />
        </mesh>
      )}
    </group>
  );
};
