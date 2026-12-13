"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, MeshTransmissionMaterial } from "@react-three/drei";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";

/**
 * The hero object: a suspended "specimen plate" — a pane of frosted glass with
 * an engraved 0° mark, lit like a studio product shot.
 *
 * Why this object: ZERO GRAUS sells uniforms, so the hero should read as a
 * *material and precision* statement rather than a fake garment. Glass + brushed
 * metal + type depth reference pattern-cutting and spec sheets, and the shape is
 * unmistakably "zero degrees" — the brand's own mark.
 *
 * Performance contract:
 *  - single canvas, ~3 meshes, no post-processing, no particle systems
 *  - DPR capped at 1.75, `frameloop="always"` but animation is transform-only
 *  - mounted only on >=1024px, non-reduced-motion, non-save-data devices
 *  - unmounts entirely when the hero scrolls out of view
 */

function Plate() {
  const group = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state, delta) => {
    if (!group.current || !inner.current) return;
    const t = state.clock.elapsedTime;
    // Slow, deliberate drift — 0.06 rad/s reads as "floating", not "spinning".
    group.current.rotation.y = THREE.MathUtils.damp(
      group.current.rotation.y,
      Math.sin(t * 0.22) * 0.34 + state.pointer.x * 0.22,
      2.2,
      delta,
    );
    group.current.rotation.x = THREE.MathUtils.damp(
      group.current.rotation.x,
      -Math.sin(t * 0.16) * 0.1 - state.pointer.y * 0.12,
      2.2,
      delta,
    );
    inner.current.position.y = Math.sin(t * 0.5) * 0.06;
  });

  return (
    <group
      ref={group}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <group ref={inner}>
        {/* Glass plate */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[2.5, 3.4, 0.16]} />
          <MeshTransmissionMaterial
            backside
            samples={6}
            resolution={384}
            thickness={0.42}
            ior={1.42}
            chromaticAberration={0.02}
            anisotropy={0.1}
            roughness={hovered ? 0.08 : 0.16}
            distortion={0.06}
            distortionScale={0.24}
            temporalDistortion={0.04}
            color="#dfe8ef"
            attenuationColor="#a9d8ff"
            attenuationDistance={2.2}
          />
        </mesh>

        {/* Metal registration frame */}
        <mesh position={[0, 0, -0.12]}>
          <boxGeometry args={[2.62, 3.52, 0.03]} />
          <meshStandardMaterial color="#20232a" metalness={0.92} roughness={0.34} />
        </mesh>

        {/* Engraved zero ring */}
        <mesh position={[0, 0.1, 0.09]}>
          <torusGeometry args={[0.52, 0.028, 20, 96]} />
          <meshStandardMaterial color="#f2f5f8" metalness={0.6} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.1, 0.09]}>
          <torusGeometry args={[0.34, 0.012, 16, 80]} />
          <meshStandardMaterial color="#a9d8ff" metalness={0.3} roughness={0.4} />
        </mesh>

        {/* Tick marks around the ring */}
        {useMemo(() => {
          const ticks = [];
          for (let i = 0; i < 36; i += 1) {
            const angle = (i / 36) * Math.PI * 2;
            const long = i % 9 === 0;
            const r = 0.66;
            ticks.push(
              <mesh
                key={i}
                position={[Math.cos(angle) * r, 0.1 + Math.sin(angle) * r, 0.09]}
                rotation={[0, 0, angle - Math.PI / 2]}
              >
                <boxGeometry args={[long ? 0.075 : 0.04, 0.008, 0.006]} />
                <meshStandardMaterial
                  color={long ? "#e9eef4" : "#7f8b98"}
                  metalness={0.5}
                  roughness={0.4}
                />
              </mesh>,
            );
          }
          return ticks;
        }, [])}
      </group>

      {/* Base pedestal */}
      <mesh position={[0, -2.05, 0]} receiveShadow>
        <cylinderGeometry args={[1.05, 1.15, 0.09, 64]} />
        <meshStandardMaterial color="#101114" metalness={0.7} roughness={0.55} />
      </mesh>
      <mesh position={[0, -1.72, 0]}>
        <cylinderGeometry args={[0.028, 0.028, 0.6, 12]} />
        <meshStandardMaterial color="#2c3038" metalness={0.9} roughness={0.3} />
      </mesh>
    </group>
  );
}

export default function HeroScene() {
  return (
    <Canvas
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0.2, 7.4], fov: 34 }}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      frameloop="always"
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
      }}
    >
      <color attach="background" args={["#060607"]} />
      <fog attach="fog" args={["#060607", 9, 16]} />

      <ambientLight intensity={0.24} />
      <spotLight position={[4.5, 6, 5]} angle={0.42} penumbra={0.9} intensity={90} color="#eef5ff" castShadow />
      <spotLight position={[-5, 2.5, 3]} angle={0.5} penumbra={1} intensity={38} color="#a9d8ff" />
      <pointLight position={[0, -3, 4]} intensity={16} color="#ffffff" />

      <Plate />

      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={4} position={[0, 5, -4]} scale={[10, 6, 1]} />
        <Lightformer form="rect" intensity={2.4} position={[-5, 1, 2]} scale={[6, 8, 1]} color="#cfe4f5" />
        <Lightformer form="rect" intensity={1.6} position={[5, -1, 2]} scale={[6, 8, 1]} color="#f5efe4" />
        <Lightformer form="circle" intensity={2.8} position={[0, -4, 3]} scale={5} />
      </Environment>
    </Canvas>
  );
}
