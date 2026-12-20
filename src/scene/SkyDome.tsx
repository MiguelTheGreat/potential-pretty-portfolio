import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { flightStore } from '../choreography/flightStore';
import { sampleSkyPalette, smoothstep, lerp } from './flightPaths';

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`;

const FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;

  uniform float uTime;
  uniform float uProgress;
  uniform vec3 uTop;
  uniform vec3 uMid;
  uniform vec3 uLow;
  uniform vec3 uHorizon;
  uniform vec3 uSunColor;
  uniform vec2 uSunPos;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    vec2 uv = vUv;
    float y = uv.y;

    // 4-band painterly sky gradient (0 = horizon bottom, 1 = zenith top)
    vec3 col = mix(uHorizon, uLow, smoothstep(0.0, 0.28, y));
    col = mix(col, uMid, smoothstep(0.24, 0.62, y));
    col = mix(col, uTop, smoothstep(0.58, 1.0, y));

    // Warm celestial sun / moon halo
    float dSun = length((uv - uSunPos) * vec2(1.45, 1.0));
    float sunGlow = exp(-dSun * 3.8) * 0.52 + exp(-dSun * 10.0) * 0.32;
    col += uSunColor * sunGlow * 0.55;

    // Subtle twinkling stars during twilight & stratosphere chapters (progress 4.6 .. 7.0)
    float starMask = smoothstep(4.5, 5.2, uProgress) * smoothstep(0.28, 0.72, y);
    if (starMask > 0.01) {
      vec2 grid = floor(uv * vec2(110.0, 70.0));
      float h = hash(grid);
      if (h > 0.975) {
        vec2 cellUv = fract(uv * vec2(110.0, 70.0)) - 0.5;
        float dist = length(cellUv);
        float twinkle = 0.55 + 0.45 * sin(uTime * 2.4 + h * 40.0);
        float star = smoothstep(0.24, 0.02, dist) * twinkle * starMask;
        col += vec3(1.0, 0.98, 0.92) * star * 0.85;
      }
    }

    // Undulating Aurora Borealis ribbon during Seoul/Stratosphere twilight (progress 5.0 .. 6.7)
    float auroraMask = smoothstep(4.6, 5.4, uProgress) * (1.0 - smoothstep(6.3, 7.0, uProgress));
    if (auroraMask > 0.01) {
      float wave1 = sin(uv.x * 5.2 + uTime * 0.55) * 0.06 + noise(vec2(uv.x * 3.0, uTime * 0.25)) * 0.08;
      float band1 = exp(-pow((y - (0.72 + wave1)) * 9.0, 2.0));
      float wave2 = cos(uv.x * 4.4 - uTime * 0.42) * 0.05;
      float band2 = exp(-pow((y - (0.62 + wave2)) * 11.0, 2.0));
      vec3 auroraCol = mix(vec3(0.42, 0.92, 0.76), vec3(0.58, 0.68, 0.98), uv.x);
      col += auroraCol * (band1 * 0.34 + band2 * 0.24) * auroraMask;
    }

    // Soft watercolor paper-grain dither so sky feels painted instead of banded
    float grain = (hash(uv * 820.0 + fract(uTime * 0.02)) - 0.5) * 0.024;
    col += grain;

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function SkyDome() {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const { size } = useThree();

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uTop: { value: new THREE.Color('#e0effc') },
      uMid: { value: new THREE.Color('#f6f5f0') },
      uLow: { value: new THREE.Color('#fee8ca') },
      uHorizon: { value: new THREE.Color('#fcd0a0') },
      uSunColor: { value: new THREE.Color('#ffe0a6') },
      uSunPos: { value: new THREE.Vector2(0.22, 0.72) }
    }),
    []
  );

  useFrame((state) => {
    if (!matRef.current) return;
    const p = flightStore.progress;
    const pal = sampleSkyPalette(p);
    const u = matRef.current.uniforms;
    u.uTime.value = state.clock.elapsedTime;
    u.uProgress.value = p;
    u.uTop.value.setRGB(pal.top[0] / 255, pal.top[1] / 255, pal.top[2] / 255);
    u.uMid.value.setRGB(pal.mid[0] / 255, pal.mid[1] / 255, pal.mid[2] / 255);
    u.uLow.value.setRGB(pal.low[0] / 255, pal.low[1] / 255, pal.low[2] / 255);
    u.uHorizon.value.setRGB(pal.horizon[0] / 255, pal.horizon[1] / 255, pal.horizon[2] / 255);
    u.uSunColor.value.setRGB(pal.sun[0] / 255, pal.sun[1] / 255, pal.sun[2] / 255);

    const sx = lerp(0.18, 0.82, smoothstep(0, 7, p));
    const sy = 0.72 - Math.sin(p * 0.65) * 0.16;
    u.uSunPos.value.set(sx, sy);
    void size;
  });

  return (
    <mesh frustumCulled={false} renderOrder={-10}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={VERT}
        fragmentShader={FRAG}
        uniforms={uniforms}
        depthWrite={false}
        depthTest={false}
      />
    </mesh>
  );
}
