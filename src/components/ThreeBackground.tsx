import React, { useRef, useMemo, useEffect, useLayoutEffect, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/*
 * Full-screen decorative background (purple node network + floating wireframe cubes).
 * Performance notes:
 *  - all ~800 nodes are drawn with ONE InstancedMesh (previously one mesh + material each),
 *  - geometry/materials are shared, nothing is allocated inside useFrame,
 *  - connections are computed once with squared distances (no sqrt, no per-pair arrays),
 *  - motion is time/delta based so it runs at the same speed on 60/120 Hz screens,
 *  - rendering stops while the tab is hidden; with reduced motion a single static frame is drawn.
 */

const NODE_COLORS = ['#8b5cf6', '#a78bfa', '#c4b5fd'];
const GRID_SIZE = 20;
const GRID_SPACING = 3;
const NODE_KEEP_RATIO = 0.3;
const MAX_LINK_DISTANCE = 6;
const LINK_KEEP_RATIO = 0.3;
const CURVE_SEGMENTS = 2;

function createNodes(): Float32Array {
  const pts: number[] = [];
  const offset = 0.5;
  for (let x = -GRID_SIZE; x <= GRID_SIZE; x += GRID_SPACING) {
    for (let y = -GRID_SIZE; y <= GRID_SIZE; y += GRID_SPACING) {
      for (let z = -GRID_SIZE; z <= GRID_SIZE; z += GRID_SPACING) {
        if (Math.random() > NODE_KEEP_RATIO) continue; // sparse look
        pts.push(
          x + (Math.random() - 0.5) * offset,
          y + (Math.random() - 0.5) * offset,
          z + (Math.random() - 0.5) * offset
        );
      }
    }
  }
  return new Float32Array(pts);
}

/** Slightly curved (quadratic bezier) links between nearby nodes. Computed once. */
function createConnections(nodes: Float32Array): Float32Array {
  const out: number[] = [];
  const count = nodes.length / 3;
  const maxSq = MAX_LINK_DISTANCE * MAX_LINK_DISTANCE;

  for (let i = 0; i < count; i++) {
    const x1 = nodes[i * 3], y1 = nodes[i * 3 + 1], z1 = nodes[i * 3 + 2];
    for (let j = i + 1; j < count; j++) {
      const x2 = nodes[j * 3], y2 = nodes[j * 3 + 1], z2 = nodes[j * 3 + 2];
      const dx = x2 - x1, dy = y2 - y1, dz = z2 - z1;
      if (Math.abs(dx) >= MAX_LINK_DISTANCE || dx * dx + dy * dy + dz * dz >= maxSq) continue;
      if (Math.random() > LINK_KEEP_RATIO) continue;

      for (let s = 0; s < CURVE_SEGMENTS; s++) {
        const mx = (x1 + x2) / 2 + (Math.random() - 0.5) * 0.5;
        const my = (y1 + y2) / 2 + (Math.random() - 0.5) * 0.5;
        const mz = (z1 + z2) / 2 + (Math.random() - 0.5) * 0.5;
        for (let k = 0; k < 2; k++) {
          const t = (s + k) / CURVE_SEGMENTS;
          const a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t;
          out.push(a * x1 + b * mx + c * x2, a * y1 + b * my + c * y2, a * z1 + b * mz + c * z2);
        }
      }
    }
  }
  return new Float32Array(out);
}

const Nodes: React.FC<{ positions: Float32Array }> = ({ positions }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null!);
  const count = positions.length / 3;
  const geometry = useMemo(() => new THREE.OctahedronGeometry(0.15, 0), []);
  const material = useMemo(() => new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.7 }), []);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    const color = new THREE.Color();
    const m = new THREE.Matrix4();
    for (let i = 0; i < count; i++) {
      m.makeTranslation(positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]);
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, color.set(NODE_COLORS[i % 3]));
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [positions, count]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material]
  );

  // Pulse: write the uniform scale straight into the instance matrices (no allocations).
  useFrame((state) => {
    const t = state.clock.elapsedTime * 2;
    const arr = meshRef.current.instanceMatrix.array as Float32Array;
    for (let i = 0; i < count; i++) {
      const s = Math.sin(t + i * 0.1) * 0.1 + 0.2;
      const o = i * 16;
      arr[o] = s;
      arr[o + 5] = s;
      arr[o + 10] = s;
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={meshRef} args={[geometry, material, count]} frustumCulled={false} />;
};

const FloatingCubes: React.FC = () => {
  const cubesRef = useRef<THREE.Group>(null!);

  const geometry = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const materials = useMemo(
    () =>
      ['#7c3aed', '#8b5cf6'].map(
        (color) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.15, wireframe: true })
      ),
    []
  );

  const cubes = useMemo(
    () =>
      Array.from({ length: 15 }, () => ({
        position: [
          (Math.random() - 0.5) * 25,
          (Math.random() - 0.5) * 25,
          (Math.random() - 0.5) * 25,
        ] as [number, number, number],
        rotation: [Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI] as [
          number,
          number,
          number,
        ],
        scale: 0.3 + Math.random() * 0.7,
      })),
    []
  );

  useEffect(
    () => () => {
      geometry.dispose();
      materials.forEach((m) => m.dispose());
    },
    [geometry, materials]
  );

  useFrame((state, delta) => {
    const f = Math.min(delta, 0.1) * 60; // frame-rate independent (tuned for 60 fps)
    const t = state.clock.elapsedTime * 0.5;
    const children = cubesRef.current.children;
    for (let i = 0; i < children.length; i++) {
      const cube = children[i];
      cube.rotation.x += 0.005 * f;
      cube.rotation.y += 0.003 * f;
      cube.position.y += Math.sin(t + i) * 0.003 * f; // gentle floating motion
    }
  });

  return (
    <group ref={cubesRef}>
      {cubes.map((cube, i) => (
        <mesh
          key={i}
          geometry={geometry}
          material={materials[i % 2]}
          position={cube.position}
          rotation={cube.rotation}
          scale={cube.scale}
        />
      ))}
    </group>
  );
};

const GeometricGridNetwork: React.FC = () => {
  const gridRef = useRef<THREE.Group>(null!);
  const lineMaterialRef = useRef<THREE.LineBasicMaterial>(null!);

  const nodes = useMemo(createNodes, []);
  const connections = useMemo(() => createConnections(nodes), [nodes]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    gridRef.current.rotation.x = Math.sin(t * 0.05) * 0.05;
    gridRef.current.rotation.y += 0.0002 * Math.min(delta, 0.1) * 60;
    lineMaterialRef.current.opacity = 0.3 + Math.sin(t * 1.5) * 0.1;
  });

  return (
    <group ref={gridRef}>
      <lineSegments frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={connections.length / 3}
            array={connections}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial ref={lineMaterialRef} color="#7c3aed" transparent opacity={0.3} />
      </lineSegments>

      <Nodes positions={nodes} />
      <FloatingCubes />
    </group>
  );
};

const usePageVisible = () => {
  const [visible, setVisible] = useState(() => !document.hidden);
  useEffect(() => {
    const onChange = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', onChange);
    return () => document.removeEventListener('visibilitychange', onChange);
  }, []);
  return visible;
};

const ThreeBackground: React.FC = () => {
  const visible = usePageVisible();
  const reducedMotion = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);

  return (
    <>
      <div className="fixed inset-0 z-0 w-full h-full pointer-events-none" aria-hidden="true">
        <Canvas
          camera={{ position: [0, 0, 30], fov: 60, near: 0.1, far: 1000 }}
          gl={{
            antialias: false, // only thin lines / tiny shapes: MSAA is not worth its cost here
            alpha: false,
            powerPreference: 'default',
            stencil: false,
            depth: true,
          }}
          dpr={[1, 1.5]}
          frameloop={!visible ? 'never' : reducedMotion ? 'demand' : 'always'}
        >
          <color attach="background" args={['#0a0a0f']} />
          <GeometricGridNetwork />
          {/* Subtle fog for depth */}
          <fog attach="fog" args={['#0a0a0f', 20, 50]} />
        </Canvas>
      </div>

      {/* Soft vignette */}
      <div
        className="fixed inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 40%, rgba(10, 10, 15, 0.95) 100%)',
          zIndex: 1,
        }}
      />
    </>
  );
};

export default ThreeBackground;
