import React, { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const GeometricGridNetwork: React.FC<{ scrollProgress: number }> = ({ scrollProgress }) => {
  const gridRef = useRef<THREE.Group>(null!);
  const nodesRef = useRef<THREE.Group>(null!);
  const connectionLinesRef = useRef<THREE.LineSegments>(null!);
  
  // Create grid nodes in 3D space
  const nodes = useMemo(() => {
    const nodePositions: [number, number, number][] = [];
    const gridSize = 20;
    const spacing = 3;
    
    for (let x = -gridSize; x <= gridSize; x += spacing) {
      for (let y = -gridSize; y <= gridSize; y += spacing) {
        for (let z = -gridSize; z <= gridSize; z += spacing) {
          // Skip some nodes for sparse look
          if (Math.random() > 0.3) continue;
          
          // Add slight random offset
          const offset = 0.5;
          nodePositions.push([
            x + (Math.random() - 0.5) * offset,
            y + (Math.random() - 0.5) * offset,
            z + (Math.random() - 0.5) * offset
          ]);
        }
      }
    }
    return nodePositions;
  }, []);

  // Create connections between nearby nodes - FIXED to be more organic
  const connections = useMemo(() => {
    const connectionVertices: number[] = [];
    const maxDistance = 6;
    
    // Create curved connections instead of straight lines
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const [x1, y1, z1] = nodes[i];
        const [x2, y2, z2] = nodes[j];
        
        const distance = Math.sqrt(
          (x2 - x1) ** 2 + (y2 - y1) ** 2 + (z2 - z1) ** 2
        );
        
        if (distance < maxDistance && Math.random() > 0.7) {
          // Add slight curve to connections to avoid boxy look
          const segments = 2; // Simple curve with 2 segments
          for (let s = 0; s < segments; s++) {
            const t1 = s / segments;
            const t2 = (s + 1) / segments;
            
            // Add slight midpoint offset for curve
            const midX = (x1 + x2) / 2 + (Math.random() - 0.5) * 0.5;
            const midY = (y1 + y2) / 2 + (Math.random() - 0.5) * 0.5;
            const midZ = (z1 + z2) / 2 + (Math.random() - 0.5) * 0.5;
            
            // Quadratic bezier curve points
            const getBezierPoint = (t: number) => {
              const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * midX + t * t * x2;
              const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * midY + t * t * y2;
              const z = (1 - t) * (1 - t) * z1 + 2 * (1 - t) * t * midZ + t * t * z2;
              return [x, y, z];
            };
            
            const [bx1, by1, bz1] = getBezierPoint(t1);
            const [bx2, by2, bz2] = getBezierPoint(t2);
            
            connectionVertices.push(bx1, by1, bz1, bx2, by2, bz2);
          }
        }
      }
    }
    
    return new Float32Array(connectionVertices);
  }, [nodes]);

  useFrame((state) => {
    if (gridRef.current) {
      // Subtle rotation
      gridRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.05) * 0.05;
      gridRef.current.rotation.y += 0.0002;
    }
    
    // Pulse effect on nodes
    if (nodesRef.current) {
      nodesRef.current.children.forEach((node, i) => {
        const pulse = Math.sin(state.clock.elapsedTime * 2 + i * 0.1) * 0.1 + 0.2;
        node.scale.setScalar(pulse);
      });
    }
    
    // Animate connection lines
    if (connectionLinesRef.current) {
      const material = connectionLinesRef.current.material as THREE.LineBasicMaterial;
      material.opacity = 0.3 + Math.sin(state.clock.elapsedTime * 1.5) * 0.1;
    }
  });

  return (
    <group ref={gridRef}>
      {/* Connection Lines - FIXED with anti-aliasing */}
      <lineSegments ref={connectionLinesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={connections.length / 3}
            array={connections}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial
          color="#7c3aed"
          transparent
          opacity={0.3}
          linewidth={1}
        />
      </lineSegments>

      {/* Nodes */}
      <group ref={nodesRef}>
        {nodes.map((position, i) => (
          <mesh key={i} position={position as [number, number, number]}>
            <octahedronGeometry args={[0.15, 0]} />
            <meshBasicMaterial
              color={i % 3 === 0 ? "#8b5cf6" : i % 3 === 1 ? "#a78bfa" : "#c4b5fd"}
              transparent
              opacity={0.7}
            />
          </mesh>
        ))}
      </group>

      {/* Floating Cubes */}
      <FloatingCubes />
    </group>
  );
};

const FloatingCubes: React.FC = () => {
  const cubesRef = useRef<THREE.Group>(null!);
  
  const cubes = useMemo(() => {
    return Array.from({ length: 15 }, (_, i) => ({
      position: [
        (Math.random() - 0.5) * 25,
        (Math.random() - 0.5) * 25,
        (Math.random() - 0.5) * 25
      ] as [number, number, number],
      rotation: [
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
      ] as [number, number, number],
      scale: 0.3 + Math.random() * 0.7
    }));
  }, []);

  useFrame((state) => {
    if (cubesRef.current) {
      cubesRef.current.children.forEach((cube, i) => {
        cube.rotation.x += 0.005;
        cube.rotation.y += 0.003;
        
        // Gentle floating motion
        cube.position.y += Math.sin(state.clock.elapsedTime * 0.5 + i) * 0.003;
      });
    }
  });

  return (
    <group ref={cubesRef}>
      {cubes.map((cube, i) => (
        <mesh
          key={i}
          position={cube.position}
          rotation={cube.rotation}
          scale={cube.scale}
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshBasicMaterial
            color={i % 2 === 0 ? "#7c3aed" : "#8b5cf6"}
            transparent
            opacity={0.15}
            wireframe={true}
          />
        </mesh>
      ))}
    </group>
  );
};

const ThreeBackground: React.FC = () => {
  return (
    <>
      {/* FIXED: Reduced blur to remove graininess */}
      <div 
        className="fixed inset-0 z-0 w-full h-full pointer-events-none"
        style={{
          backdropFilter: 'blur(0.8px)',
          WebkitBackdropFilter: 'blur(0.8px)',
          backgroundColor: 'rgba(10, 10, 15, 0.05)', // Reduced opacity
        }}
      />
      
      <div className="fixed inset-0 z-0 w-full h-full pointer-events-none">
        <Canvas 
          camera={{ 
            position: [0, 0, 30], 
            fov: 60,
            near: 0.1,
            far: 1000
          }}
          // FIXED: Add anti-aliasing and better rendering settings
          gl={{
            antialias: true,
            alpha: false,
            powerPreference: "high-performance",
            stencil: false,
            depth: true
          }}
          // FIXED: Remove dpr or set it properly
          dpr={Math.min(window.devicePixelRatio, 1.5)}
        >
          {/* Dark background - FIXED: Solid color without texture */}
          <color attach="background" args={['#0a0a0f']} />
          
          {/* Very minimal lighting */}
          <ambientLight intensity={0.2} color="#1e1b4b" />
          <pointLight 
            position={[10, 10, 10]} 
            intensity={0.3} 
            color="#4f46e5" 
          />
          <pointLight 
            position={[-10, -10, -10]} 
            intensity={0.2} 
            color="#7c3aed" 
          />
          
          {/* Main grid network */}
          <GeometricGridNetwork scrollProgress={0} />
          
          {/* Subtle fog for depth */}
          <fog attach="fog" args={['#0a0a0f', 20, 50]} />
        </Canvas>
      </div>
      
      {/* FIXED: Add smooth gradient overlay instead of heavy blur */}
      <div 
        className="fixed inset-0 z-0 w-full h-full pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 40%, rgba(10, 10, 15, 0.95) 100%)',
          zIndex: 1
        }}
      />
    </>
  );
};

export default ThreeBackground;