"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

const vertexShader = /* glsl */ `
  void main() {
    gl_Position = vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  precision mediump float;
  uniform vec2 uResolution;
  uniform float uTime;
  uniform vec3 uAccent;

  // Cheap deterministic noise (sin-based)
  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / uResolution.xy;
    // Build a dot grid at ~28px spacing — converts to uv space.
    vec2 gridUv = uv * uResolution.xy / 28.0;
    vec2 cell = fract(gridUv) - 0.5;
    float dotDistance = length(cell);
    float dotMask = smoothstep(0.10, 0.18, dotDistance);

    // Subtle drift via low-freq noise to add life.
    float n = hash(floor(gridUv) + floor(uTime * 0.05));
    float twinkle = step(0.94, n);

    // Default greyscale brightness for dots
    float base = 1.0 - dotMask;
    vec3 baseColor = mix(vec3(0.65), uAccent, twinkle * 0.6);
    vec3 col = baseColor * base * 0.6;

    // Vignette so the dots fade at the edges
    float vig = 1.0 - smoothstep(0.45, 0.95, distance(uv, vec2(0.5, 0.42)));
    col *= vig;

    gl_FragColor = vec4(col, base * 0.03 * vig);
  }
`;

function ShaderPlane(): React.ReactElement {
  const ref = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uResolution: { value: new THREE.Vector2(1, 1) },
      uTime: { value: 0 },
      uAccent: { value: new THREE.Color("#46b3f2") },
    }),
    [],
  );

  useFrame((state) => {
    const mat = ref.current;
    if (!mat) return;
    const dpr = Math.min(state.gl.getPixelRatio(), 1.5);
    mat.uniforms.uTime.value = state.clock.elapsedTime;
    mat.uniforms.uResolution.value.set(
      state.size.width * dpr,
      state.size.height * dpr,
    );
  });

  return (
    <mesh>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={ref}
        transparent
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        depthTest={false}
      />
    </mesh>
  );
}

/**
 * R3F shader background for the hero. Uses `frameloop="demand"` so it doesn't
 * burn frames after the initial render — we explicitly invalidate every few
 * seconds for the very subtle twinkle effect.
 *
 * Mount via IntersectionObserver + requestIdleCallback after LCP — see the
 * `hero-shader-mount.tsx` companion file.
 */
export default function HeroShader(): React.ReactElement {
  return (
    <Canvas
      gl={{
        alpha: true,
        antialias: false,
        powerPreference: "low-power",
      }}
      dpr={[1, 1.5]}
      frameloop="always"
      orthographic
      camera={{ position: [0, 0, 1], zoom: 1 }}
      style={{ pointerEvents: "none" }}
    >
      <ShaderPlane />
    </Canvas>
  );
}
