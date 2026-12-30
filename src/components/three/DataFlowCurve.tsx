import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { useSimulation } from '../../engine/useSimulation';

interface DataFlowCurveProps {
  start: [number, number, number];
  end: [number, number, number];
  color?: string;
  active?: boolean;
  arcHeight?: number;
  showPacket?: boolean;
  packetColor?: string;
  speed?: number;
}

export const DataFlowCurve: React.FC<DataFlowCurveProps> = ({
  start,
  end,
  color = '#42A5FF',
  active = false,
  arcHeight = 0.85,
  showPacket = false,
  packetColor = '#FF1744',
  speed = 0.75,
}) => {
  const { reducedMotion } = useSimulation();
  const packetRef = useRef<THREE.Mesh>(null);

  const { curve, points } = useMemo(() => {
    const p0 = new THREE.Vector3(...start);
    const p2 = new THREE.Vector3(...end);
    const mid = p0.clone().add(p2).multiplyScalar(0.5);
    mid.y += arcHeight;
    const c = new THREE.QuadraticBezierCurve3(p0, mid, p2);
    return {
      curve: c,
      points: c.getPoints(28).map((v) => [v.x, v.y, v.z] as [number, number, number]),
    };
  }, [start, end, arcHeight]);

  useFrame(({ clock }) => {
    if (!packetRef.current || (!active && !showPacket)) return;
    const t = reducedMotion ? 0.5 : (clock.getElapsedTime() * speed) % 1;
    const pos = curve.getPoint(t);
    packetRef.current.position.copy(pos);
  });

  return (
    <group>
      <Line
        points={points}
        color={active ? '#FF1744' : color}
        lineWidth={active ? 2.4 : 1.25}
        transparent
        opacity={active ? 0.92 : 0.38}
      />
      {(active || showPacket) && (
        <mesh ref={packetRef}>
          <sphereGeometry args={[active ? 0.1 : 0.072, 12, 12]} />
          <meshBasicMaterial color={active ? '#ff5277' : packetColor} toneMapped={false} />
        </mesh>
      )}
    </group>
  );
};
