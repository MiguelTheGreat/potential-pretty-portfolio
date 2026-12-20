import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { flightStore } from '../choreography/flightStore';
import { computeFlightKinematics, lerp, sampleSkyPalette, clamp } from './flightPaths';

const AMBIENT_COUNT = 26;
const WIPE_COUNT = 28;
const CONTRAIL_COUNT = 24;
const TOTAL_PUFFS = AMBIENT_COUNT + WIPE_COUNT + CONTRAIL_COUNT;

interface AmbientCloud {
  x: number;
  y: number;
  z: number;
  scale: number;
  speed: number;
  wobble: number;
}

export function CloudWipeSystem({ hideWipes = false }: { hideWipes?: boolean }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colorA = useMemo(() => new THREE.Color(), []);

  // Pre-seed ambient clouds softly at the far perimeter so center editorial text stays crisp
  const ambientClouds = useMemo<AmbientCloud[]>(() => {
    const arr: AmbientCloud[] = [];
    for (let i = 0; i < AMBIENT_COUNT; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      arr.push({
        x: (Math.random() - 0.5) * 28,
        y: side > 0 ? 4.4 + Math.random() * 2.4 : -4.2 - Math.random() * 2.2,
        z: -6.5 - Math.random() * 7.5,
        scale: 0.65 + Math.random() * 1.1,
        speed: 0.12 + Math.random() * 0.22,
        wobble: Math.random() * Math.PI * 2
      });
    }
    return arr;
  }, []);

  // Contrail ring buffer trailing directly behind the 3D biplane
  const contrails = useMemo(
    () =>
      Array.from({ length: CONTRAIL_COUNT }, () => ({
        pos: new THREE.Vector3(0, -40, 0),
        life: 0,
        scale: 0.2
      })),
    []
  );
  const trailCursor = useRef(0);
  const emitTimer = useRef(0);

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    const dt = Math.min(0.05, delta);
    const t = state.clock.elapsedTime;
    const pal = sampleSkyPalette(flightStore.progress);

    // Darken cloud luminance smoothly on twilight chapters so cream text remains ultra-legible!
    const mat = meshRef.current.material as THREE.MeshStandardMaterial;
    if (pal.dark) {
      colorA.setRGB(pal.cloudShade[0] / 255, pal.cloudShade[1] / 255, pal.cloudShade[2] / 255);
      mat.opacity = 0.52;
    } else {
      colorA.setRGB(pal.cloudLit[0] / 255, pal.cloudLit[1] / 255, pal.cloudLit[2] / 255);
      mat.opacity = 0.72;
    }
    mat.color.copy(colorA);

    const kin = computeFlightKinematics(
      flightStore.progress,
      t,
      flightStore.pointerX,
      flightStore.pointerY,
      flightStore.velocity
    );

    // 1. Ambient drifting clouds
    for (let i = 0; i < AMBIENT_COUNT; i++) {
      const c = ambientClouds[i];
      c.x += c.speed * dt;
      if (c.x > 13.5) c.x = -13.5;
      dummy.position.set(
        c.x - flightStore.pointerX * 0.55,
        c.y + Math.sin(t * 0.4 + c.wobble) * 0.18 - flightStore.pointerY * 0.3,
        c.z
      );
      dummy.scale.set(c.scale * 1.55, c.scale * 0.88, c.scale * 0.9);
      dummy.rotation.set(0, 0, Math.sin(t * 0.2 + c.wobble) * 0.08);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }

    // 2. Directional 3D Cloud-Curtain Wipes directly behind the biplane!
    const wEnv = !hideWipes && kin.isWiping ? Math.sin(kin.wipeT * Math.PI) : 0;
    for (let j = 0; j < WIPE_COUNT; j++) {
      const idx = AMBIENT_COUNT + j;
      if (wEnv < 0.015) {
        dummy.position.set(0, -50, 0);
        dummy.scale.setScalar(0.001);
        dummy.updateMatrix();
        meshRef.current.setMatrixAt(idx, dummy.matrix);
        continue;
      }

      const u = j / (WIPE_COUNT - 1);
      const w = kin.wipeT;
      let cx = 0;
      let cy = 0;
      const cz = 2.6 + (j % 3) * 0.6;

      if (kin.wipeSeg === 0 || kin.wipeSeg === 4) {
        // Left -> Right sweeping wall
        cx = lerp(-10.5, 10.5, w) - 1.2 - Math.sin(u * Math.PI) * 1.4;
        cy = (u - 0.5) * 11.5;
      } else if (kin.wipeSeg === 1) {
        // Top-Right -> Bottom-Left diagonal curtain
        const diagX = lerp(10.5, -10.5, w);
        const diagY = lerp(6.2, -6.2, w);
        const perp = (u - 0.5) * 14.0;
        cx = diagX + perp * 0.58;
        cy = diagY + perp * 0.58;
      } else if (kin.wipeSeg === 2) {
        // Bottom -> Top rising cloud bank
        cx = (u - 0.5) * 18.0;
        cy = lerp(-6.8, 6.8, w) - 1.2;
      } else if (kin.wipeSeg === 3) {
        // Right -> Left crosswind curtain
        cx = lerp(10.5, -10.5, w) + 1.2 + Math.sin(u * Math.PI) * 1.3;
        cy = (u - 0.5) * 11.5;
      } else if (kin.wipeSeg === 5) {
        // Bottom-Left -> Top-Right twilight ascent
        const diagX = lerp(-10.5, 10.5, w);
        const diagY = lerp(-6.2, 6.2, w);
        const perp = (u - 0.5) * 14.0;
        cx = diagX - perp * 0.58;
        cy = diagY + perp * 0.58;
      } else {
        // Curved sunset arc ribbon
        const tw = clamp(w - 0.04 - u * 0.18, 0, 1);
        const inv = 1 - tw;
        cx = inv * inv * -10.2 + 2 * inv * tw * 0.2 + tw * tw * 10.2;
        cy = inv * inv * 4.0 + 2 * inv * tw * -4.2 + tw * tw * 3.4 + (u - 0.5) * 6.5;
      }

      const sc = (1.15 + (j % 4) * 0.35) * Math.min(1, wEnv * 1.5);
      dummy.position.set(cx, cy, cz);
      dummy.scale.set(sc * 1.45, sc * 0.95, sc * 0.85);
      dummy.rotation.set(0, 0, j * 0.4);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(idx, dummy.matrix);
    }

    // 3. Soft contrail puffs emitted behind the biplane
    emitTimer.current += dt;
    const emitInterval = kin.isWiping ? 0.03 : 0.09;
    if (!hideWipes && emitTimer.current >= emitInterval) {
      emitTimer.current = 0;
      const c = contrails[trailCursor.current % CONTRAIL_COUNT];
      trailCursor.current++;
      c.pos.copy(kin.planePos).add(new THREE.Vector3(-0.6, 0, -0.2));
      c.life = 1.0;
      c.scale = kin.isWiping ? 0.55 : 0.24;
    }

    for (let k = 0; k < CONTRAIL_COUNT; k++) {
      const idx = AMBIENT_COUNT + WIPE_COUNT + k;
      const c = contrails[k];
      c.life -= dt * 0.65;
      if (c.life <= 0.01) {
        dummy.position.set(0, -50, 0);
        dummy.scale.setScalar(0.001);
      } else {
        c.scale += dt * 0.45;
        dummy.position.copy(c.pos);
        dummy.scale.setScalar(c.scale * c.life);
      }
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(idx, dummy.matrix);
    }

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, TOTAL_PUFFS]} frustumCulled={false}>
      <icosahedronGeometry args={[1, 2]} />
      <meshStandardMaterial color="#fffdf9" roughness={0.92} metalness={0.0} transparent opacity={0.86} />
    </instancedMesh>
  );
}
