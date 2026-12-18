import React, { useMemo } from 'react';
import { ThreeCanvas } from '@remotion/three';
import * as THREE from 'three';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

interface NodeSpec {
  id: string;
  chaoticPos: [number, number, number];
  orderedPos: [number, number, number];
  radius: number;
  kind: 'blocker' | 'selected' | 'downstream' | 'context';
}

interface EdgeSpec {
  from: number;
  to: number;
  critical?: boolean;
}

const NODES: NodeSpec[] = [
  { id: 'KAN-5', chaoticPos: [-2.8, 1.3, -1.2], orderedPos: [-2.4, 0.0, 0.0], radius: 0.34, kind: 'blocker' },
  { id: 'KAN-4', chaoticPos: [0.3, -1.1, 1.4], orderedPos: [0.0, 0.0, 0.0], radius: 0.32, kind: 'selected' },
  { id: 'KAN-6', chaoticPos: [2.7, 1.4, -0.6], orderedPos: [2.4, 0.0, 0.0], radius: 0.28, kind: 'downstream' },
  { id: 'C-1', chaoticPos: [-3.9, -1.6, 0.8], orderedPos: [-2.4, 1.4, -1.2], radius: 0.16, kind: 'context' },
  { id: 'C-2', chaoticPos: [-1.1, 2.2, 1.9], orderedPos: [-1.2, -1.35, -1.1], radius: 0.15, kind: 'context' },
  { id: 'C-3', chaoticPos: [1.5, -2.0, -1.7], orderedPos: [1.2, 1.35, -1.1], radius: 0.16, kind: 'context' },
  { id: 'C-4', chaoticPos: [3.6, -0.8, 1.5], orderedPos: [2.4, -1.3, -1.2], radius: 0.15, kind: 'context' },
  { id: 'C-5', chaoticPos: [-0.2, 2.0, -2.4], orderedPos: [0.0, 1.5, -1.4], radius: 0.14, kind: 'context' },
];

const EDGES: EdgeSpec[] = [
  { from: 0, to: 1, critical: true },
  { from: 1, to: 2, critical: true },
  { from: 3, to: 0 },
  { from: 4, to: 1 },
  { from: 5, to: 2 },
  { from: 6, to: 2 },
  { from: 7, to: 1 },
];

const EdgeSegment: React.FC<{
  start: [number, number, number];
  end: [number, number, number];
  color: string;
  opacity: number;
  thickness: number;
}> = ({ start, end, color, opacity, thickness }) => {
  const { mid, length, quat } = useMemo(() => {
    const a = new THREE.Vector3(...start);
    const b = new THREE.Vector3(...end);
    const dir = b.clone().sub(a);
    const len = Math.max(0.001, dir.length());
    const midpoint = a.clone().add(b).multiplyScalar(0.5);
    const q = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.normalize()
    );
    return {
      mid: [midpoint.x, midpoint.y, midpoint.z] as [number, number, number],
      length: len,
      quat: [q.x, q.y, q.z, q.w] as [number, number, number, number],
    };
  }, [start, end]);

  return (
    <mesh position={mid} quaternion={quat}>
      <cylinderGeometry args={[thickness, thickness, length, 8]} />
      <meshStandardMaterial color={color} transparent opacity={opacity} roughness={0.35} metalness={0.5} />
    </mesh>
  );
};

export const Network3D: React.FC<{
  mode: 'disrupt-converge' | 'resolve';
  startOrderFrame?: number;
  endOrderFrame?: number;
  width?: number;
  height?: number;
  opacity?: number;
}> = ({
  mode,
  startOrderFrame = 0,
  endOrderFrame = 180,
  width,
  height,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const cfg = useVideoConfig();
  const w = width ?? cfg.width;
  const h = height ?? cfg.height;

  const progress = interpolate(frame, [startOrderFrame, endOrderFrame], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const smooth = progress * progress * (3 - 2 * progress);

  const yaw = mode === 'disrupt-converge' ? (frame * 0.0045) - 0.15 : (frame * 0.003);
  const pitch = Math.sin(frame * 0.012) * 0.08;

  const positions = NODES.map((n) => [
    n.chaoticPos[0] + (n.orderedPos[0] - n.chaoticPos[0]) * smooth,
    n.chaoticPos[1] + (n.orderedPos[1] - n.chaoticPos[1]) * smooth,
    n.chaoticPos[2] + (n.orderedPos[2] - n.chaoticPos[2]) * smooth,
  ] as [number, number, number]);

  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.14);

  return (
    <div style={{ width: w, height: h, opacity }}>
      <ThreeCanvas
        width={w}
        height={h}
        orthographic={false}
        camera={{ fov: 42, position: [0, 0.2, 6.2] }}
      >
        <color attach="background" args={['#11161f']} />
        <ambientLight intensity={0.45} />
        <directionalLight position={[4, 6, 5]} intensity={1.1} color="#dbeafe" />
        <pointLight position={[-3, 2, 3]} intensity={0.9} color="#388bff" />
        <pointLight position={[0, 0, 2]} intensity={mode === 'resolve' ? 0.4 * (1 - smooth) : 0.9} color="#c9372c" />

        <group rotation={[pitch, yaw, 0]}>
          {EDGES.map((e, idx) => {
            const crit = Boolean(e.critical);
            const col = crit
              ? mode === 'resolve' && smooth > 0.55
                ? '#388bff'
                : '#c9372c'
              : '#3b526b';
            return (
              <EdgeSegment
                key={idx}
                start={positions[e.from]}
                end={positions[e.to]}
                color={col}
                opacity={crit ? 0.85 : 0.4}
                thickness={crit ? 0.022 : 0.01}
              />
            );
          })}

          {NODES.map((n, idx) => {
            let color = '#475569';
            let emissive = '#1e293b';
            let emissiveIntensity = 0.35;
            if (n.kind === 'blocker') {
              const resolved = mode === 'resolve' && smooth > 0.55;
              color = resolved ? '#388bff' : '#c9372c';
              emissive = resolved ? '#1d4ed8' : '#991b1b';
              emissiveIntensity = resolved ? 0.7 : 0.7 + 0.5 * pulse;
            } else if (n.kind === 'selected') {
              color = '#60a5fa';
              emissive = '#1e40af';
              emissiveIntensity = 0.55;
            } else if (n.kind === 'downstream') {
              const resolved = mode === 'resolve' && smooth > 0.65;
              color = resolved ? '#38bdf8' : '#e28743';
              emissive = resolved ? '#0369a1' : '#9a3412';
              emissiveIntensity = 0.5;
            }
            return (
              <mesh key={n.id} position={positions[idx]} rotation={[frame * 0.008, frame * 0.01, 0]}>
                <sphereGeometry args={[n.radius, 36, 36]} />
                <meshStandardMaterial
                  color={color}
                  emissive={emissive}
                  emissiveIntensity={emissiveIntensity}
                  roughness={0.28}
                  metalness={0.65}
                />
              </mesh>
            );
          })}
        </group>
      </ThreeCanvas>
    </div>
  );
};
