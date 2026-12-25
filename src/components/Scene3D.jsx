import React, { useRef, useState, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { RoundedBox, Text, Html, OrbitControls, ContactShadows, Line } from '@react-three/drei';
import * as THREE from 'three';
import { buildMemorySceneModel } from '../engine/memoryVisualizer';

function MemoryCube({ position, name, value, addr, isTarget, isActive, isPointer, hdMode, onSelect }) {
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);

  const baseColor = isPointer ? '#7C3AED' : isTarget ? '#FF7A00' : '#2563EB';
  const emissiveColor = isPointer ? '#A855F7' : isTarget ? '#FF5500' : '#0EA5E9';

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.getElapsedTime();
    const targetY = isActive ? Math.sin(t * 3) * 0.07 + 0.08 : Math.sin(t * 1.4 + position[0]) * 0.025;
    meshRef.current.position.y = THREE.MathUtils.lerp(meshRef.current.position.y, targetY, 0.12);
    const targetScale = hovered ? 1.07 : isActive ? 1.04 : 1.0;
    meshRef.current.scale.setScalar(THREE.MathUtils.lerp(meshRef.current.scale.x, targetScale, 0.15));
  });

  return (
    <group position={position}>
      <Html position={[0, 1.06, 0]} center distanceFactor={8}>
        <div
          className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold tracking-wide text-white shadow-md ${
            isPointer
              ? 'bg-[#7C3AED] ring-1 ring-[#C4B5FD]'
              : isTarget
                ? 'bg-[#FF7A00] ring-2 ring-[#FDBA74]'
                : 'bg-[#2563EB] ring-1 ring-[#93C5FD]'
          }`}
        >
          {isPointer ? `*${name}` : name}
        </div>
      </Html>

      <group
        ref={meshRef}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        onClick={() => onSelect && onSelect({ name, value, addr })}
      >
        <RoundedBox args={[1.28, 1.28, 1.28]} radius={0.16} smoothness={hdMode ? 5 : 3}>
          <meshPhysicalMaterial
            color={baseColor}
            emissive={emissiveColor}
            emissiveIntensity={isActive ? 0.55 : 0.28}
            roughness={0.2}
            metalness={0.15}
            clearcoat={0.9}
            transparent={false}
            opacity={1}
          />
        </RoundedBox>
        <Text
          position={[0, 0, 0.67]}
          fontSize={isPointer ? 0.26 : 0.48}
          fontWeight={700}
          color="#FFFFFF"
          anchorX="center"
          anchorY="middle"
        >
          {String(value)}
        </Text>
      </group>

      {/* Memory Address Label */}
      <Text position={[0, -0.82, 0.4]} fontSize={0.16} color="#94A3B8" anchorX="center">
        {addr}
      </Text>
    </group>
  );
}

function ArrayRow3D({ position, name, elements, addr, activeIndex, hdMode, onSelect }) {
  const cellSpacing = 1.12;
  const startX = -((elements.length - 1) * cellSpacing) / 2;

  return (
    <group position={position}>
      <Html position={[0, 0.98, 0]} center distanceFactor={8}>
        <div className="rounded-full bg-[#2563EB] px-3 py-0.5 font-mono text-[11px] font-bold text-white shadow ring-1 ring-[#93C5FD]">
          {name}[] ({addr})
        </div>
      </Html>
      {elements.map((el, idx) => {
        const isIdxActive = activeIndex === idx;
        return (
          <group key={idx} position={[startX + idx * cellSpacing, 0, 0]}>
            <RoundedBox
              args={[0.96, 0.96, 0.96]}
              radius={0.12}
              smoothness={hdMode ? 4 : 2}
              onClick={() => onSelect && onSelect({ name: `${name}[${idx}]`, value: el, addr })}
            >
              <meshPhysicalMaterial
                color={isIdxActive ? '#FF7A00' : '#1D4ED8'}
                emissive={isIdxActive ? '#FF5500' : '#0EA5E9'}
                emissiveIntensity={isIdxActive ? 0.6 : 0.25}
                roughness={0.2}
                transparent={false}
                opacity={1}
              />
            </RoundedBox>
            <Text position={[0, 0, 0.51]} fontSize={0.38} fontWeight={700} color="#FFFFFF" anchorX="center" anchorY="middle">
              {String(el)}
            </Text>
            <Text position={[0, -0.68, 0.3]} fontSize={0.16} color="#CBD5E1" anchorX="center">
              [{idx}]
            </Text>
          </group>
        );
      })}
    </group>
  );
}

function HeapNode3D({ position, node, hdMode, onSelect }) {
  return (
    <group position={position}>
      <Html position={[0, 0.88, 0]} center distanceFactor={8}>
        <div className="rounded-full bg-[#7C3AED] px-2.5 py-0.5 font-mono text-[10.5px] font-bold text-white shadow ring-1 ring-[#C4B5FD]">
          {node.label} ({node.addr})
        </div>
      </Html>
      <RoundedBox
        args={[1.45, 0.92, 0.92]}
        radius={0.12}
        smoothness={hdMode ? 4 : 2}
        onClick={() => onSelect && onSelect({ name: node.label, value: node.data, addr: node.addr })}
      >
        <meshPhysicalMaterial
          color={node.freed ? '#475569' : node.isActive ? '#FF7A00' : '#6D28D9'}
          emissive={node.freed ? '#000000' : node.isActive ? '#FF5500' : '#7C3AED'}
          emissiveIntensity={node.isActive ? 0.55 : 0.3}
          roughness={0.22}
          transparent={Boolean(node.freed)}
          opacity={node.freed ? 0.4 : 1}
        />
      </RoundedBox>
      <Text position={[-0.25, 0, 0.49]} fontSize={0.34} fontWeight={700} color="#FFFFFF" anchorX="center" anchorY="middle">
        {String(node.data ?? '—')}
      </Text>
      <Text position={[0.38, 0, 0.49]} fontSize={0.15} fontWeight={600} color="#E2E8F0" anchorX="center" anchorY="middle">
        {node.next ? '→' : 'NULL'}
      </Text>
    </group>
  );
}

function PointerArrow({ from, to, color = '#A855F7' }) {
  const mid = [(from[0] + to[0]) / 2, Math.max(from[1], to[1]) + 0.55, (from[2] + to[2]) / 2];
  return (
    <Line
      points={[from, mid, to]}
      color={color}
      lineWidth={2.5}
      dashed={false}
    />
  );
}

function FlowParticles({ startX, endX, active }) {
  const particleRef = useRef();
  useFrame((state) => {
    if (!particleRef.current || !active) return;
    const t = (state.clock.getElapsedTime() * 1.1) % 1;
    particleRef.current.position.x = THREE.MathUtils.lerp(startX, endX, t);
    particleRef.current.position.y = -0.78 + Math.sin(t * Math.PI) * 0.14;
  });
  if (!active) return null;
  return (
    <mesh ref={particleRef} position={[startX, -0.78, 0.3]}>
      <sphereGeometry args={[0.09, 16, 16]} />
      <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={1.6} />
    </mesh>
  );
}

export default function Scene3D({ step, hdMode, onInspectVar }) {
  const scene = useMemo(() => buildMemorySceneModel(step), [step]);
  const { stackFrames, heapNodes, pointerLinks, operation, operator, activeIndex } = scene;

  const topFrame = stackFrames[stackFrames.length - 1];
  const scalarAndPtrItems = (topFrame?.items || []).filter((i) => i.kind !== 'array');
  const arrayItems = (topFrame?.items || []).filter((i) => i.kind === 'array');

  // Compute positions for stack items
  const spacing = scalarAndPtrItems.length > 3 ? 2.0 : 2.35;
  const startX = -((scalarAndPtrItems.length - 1) * spacing) / 2;
  const stackY = heapNodes.length > 0 ? 0.65 : arrayItems.length > 0 ? 0.55 : 0;

  // Map address -> 3D coordinates for pointer arrows
  const coordMap = {};
  scalarAndPtrItems.forEach((item, idx) => {
    coordMap[item.addr] = [startX + idx * spacing, stackY, 0];
  });

  const heapSpacing = 2.25;
  const heapStartX = -((heapNodes.length - 1) * heapSpacing) / 2;
  heapNodes.forEach((node, idx) => {
    coordMap[node.addr] = [heapStartX + idx * heapSpacing, -0.85, 0.4];
  });

  const isBinaryOp = operation === 'binary_op';

  return (
    <Canvas
      gl={{ preserveDrawingBuffer: true }}
      camera={{ position: [0, 0.75, 6.8], fov: 42 }}
      dpr={hdMode ? [1, 2] : [1, 1.25]}
      className="h-full w-full"
    >
      <color attach="background" args={['#0F172A']} />
      <fog attach="fog" args={['#0F172A', 10, 20]} />

      <ambientLight intensity={0.75} />
      <directionalLight position={[4, 6, 5]} intensity={1.3} color="#ffffff" />
      <pointLight position={[-4, 2, 3]} intensity={1.2} color="#38BDF8" />
      <pointLight position={[4, 2, 3]} intensity={1.4} color="#FF7A00" />

      {/* Stage Platform */}
      <mesh position={[0, -1.45, 0]} receiveShadow>
        <boxGeometry args={[12, 0.16, 5]} />
        <meshStandardMaterial color="#1E293B" roughness={0.35} metalness={0.5} />
      </mesh>
      <ContactShadows position={[0, -1.36, 0]} opacity={0.5} scale={13} blur={2.2} far={4} />

      {/* Call Stack Frame Badge when multiple frames (e.g. Recursion) */}
      {stackFrames.length > 1 && (
        <Html position={[-3.6, 1.75, 0]} center>
          <div className="rounded-xl border border-purple-400/40 bg-slate-900/90 px-3 py-1.5 text-[11px] font-semibold text-white shadow-lg">
            <div className="text-[10px] uppercase tracking-wider text-purple-300">Call Stack ({stackFrames.length})</div>
            {stackFrames
              .slice()
              .reverse()
              .map((f, i) => (
                <div key={f.id} className={`font-mono ${i === 0 ? 'text-[#FF9F43] font-bold' : 'text-slate-300'}`}>
                  {i === 0 ? '▶ ' : '  '}{f.name}
                </div>
              ))}
          </div>
        </Html>
      )}

      {/* Scalar & Pointer Variables */}
      {scalarAndPtrItems.length === 0 && arrayItems.length === 0 && heapNodes.length === 0 ? (
        <Text position={[0, 0.2, 0]} fontSize={0.3} color="#94A3B8" anchorX="center">
          Press Play to begin execution trace
        </Text>
      ) : (
        scalarAndPtrItems.map((item, idx) => {
          const x = startX + idx * spacing;
          return (
            <React.Fragment key={item.name}>
              <MemoryCube
                position={[x, stackY, 0]}
                name={item.name}
                value={item.displayValue}
                addr={item.addr}
                isTarget={item.isTarget}
                isActive={item.isActive}
                isPointer={item.kind === 'pointer'}
                hdMode={hdMode}
                onSelect={onInspectVar}
              />
              {isBinaryOp && scalarAndPtrItems.length >= 3 && idx === 0 && (
                <Text position={[x + spacing / 2, stackY, 0]} fontSize={0.6} fontWeight={800} color="#FF9F43" anchorX="center" anchorY="middle">
                  {operator || '+'}
                </Text>
              )}
              {isBinaryOp && scalarAndPtrItems.length >= 3 && idx === 1 && (
                <Text position={[x + spacing / 2, stackY, 0]} fontSize={0.6} fontWeight={800} color="#FACC15" anchorX="center" anchorY="middle">
                  =
                </Text>
              )}
            </React.Fragment>
          );
        })
      )}

      {/* Arrays */}
      {arrayItems.map((arr, idx) => (
        <ArrayRow3D
          key={arr.name}
          position={[0, -0.55 - idx * 1.3, 0]}
          name={arr.name}
          elements={arr.value}
          addr={arr.addr}
          activeIndex={activeIndex}
          hdMode={hdMode}
          onSelect={onInspectVar}
        />
      ))}

      {/* Heap Nodes (Linked List / Dynamic Objects) */}
      {heapNodes.map((node, idx) => (
        <HeapNode3D
          key={node.addr}
          position={[heapStartX + idx * heapSpacing, -0.85, 0.4]}
          node={node}
          hdMode={hdMode}
          onSelect={onInspectVar}
        />
      ))}

      {/* Pointer Relationship Arrows */}
      {pointerLinks.map((link, idx) => {
        const from = coordMap[link.fromAddr];
        const to = coordMap[link.toAddr];
        if (!from || !to) return null;
        return (
          <PointerArrow
            key={`${link.fromAddr}-${link.toAddr}-${idx}`}
            from={from}
            to={to}
            color={link.fromType === 'heap' ? '#38BDF8' : '#A855F7'}
          />
        );
      })}

      {/* Flowing value particles */}
      {isBinaryOp && scalarAndPtrItems.length >= 2 && (
        <FlowParticles
          startX={startX}
          endX={startX + (scalarAndPtrItems.length - 1) * spacing}
          active
        />
      )}

      <OrbitControls
        enablePan={false}
        minDistance={4.0}
        maxDistance={10.5}
        minPolarAngle={Math.PI / 5}
        maxPolarAngle={Math.PI / 2.02}
      />
    </Canvas>
  );
}
