import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { flightStore } from '../choreography/flightStore';
import { computePlanePose, setBasisQuaternion } from './flightPaths';

/**
 * Creates a crisp 2-tone cel-shading gradient map so MeshToonMaterial renders
 * with clean flat illustrated storybook bands instead of glossy 3D shading.
 */
function createToonMap(): THREE.DataTexture {
  const data = new Uint8Array([175, 175, 175, 255, 255, 255, 255, 255]);
  const tex = new THREE.DataTexture(data, 2, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Orthographic 2.5D Flat Cel-Shaded Crimson-and-Ivory Biplane with crisp comic ink outlines.
 * Matches flat solid backgrounds and 2D flat clouds seamlessly from every angle.
 */
export function BiplaneRig() {
  const rootRef = useRef<THREE.Group>(null);
  const propRef = useRef<THREE.Group>(null);
  const scarfRef = useRef<THREE.Mesh>(null);
  const { size } = useThree();

  const toonMap = useMemo(() => createToonMap(), []);

  // Tapered vintage fuselage along +X
  const fuselageGeo = useMemo(() => {
    const pts: THREE.Vector2[] = [
      new THREE.Vector2(0.01, -1.78),
      new THREE.Vector2(0.09, -1.68),
      new THREE.Vector2(0.15, -1.32),
      new THREE.Vector2(0.24, -0.78),
      new THREE.Vector2(0.32, -0.22),
      new THREE.Vector2(0.37, 0.28),
      new THREE.Vector2(0.38, 0.84),
      new THREE.Vector2(0.35, 1.18),
      new THREE.Vector2(0.27, 1.32),
      new THREE.Vector2(0.01, 1.35)
    ];
    const geo = new THREE.LatheGeometry(pts, 28);
    geo.rotateZ(-Math.PI / 2);
    geo.scale(1, 0.96, 0.88);
    return geo;
  }, []);

  const makeWingGeo = (span: number, chord: number, thickness: number) => {
    const shape = new THREE.Shape();
    const halfC = chord / 2;
    shape.moveTo(halfC, 0);
    shape.quadraticCurveTo(halfC * 0.45, thickness, -halfC * 0.25, thickness * 0.72);
    shape.quadraticCurveTo(-halfC * 0.85, thickness * 0.3, -halfC, 0);
    shape.quadraticCurveTo(-halfC * 0.6, -thickness * 0.32, 0, -thickness * 0.38);
    shape.quadraticCurveTo(halfC * 0.72, -thickness * 0.35, halfC, 0);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: span,
      bevelEnabled: true,
      bevelThickness: 0.07,
      bevelSize: 0.055,
      bevelSegments: 4,
      curveSegments: 14
    });
    geo.translate(0, 0, -span / 2);
    return geo;
  };

  const upperWingGeo = useMemo(() => makeWingGeo(3.62, 0.82, 0.105), []);
  const lowerWingGeo = useMemo(() => makeWingGeo(3.12, 0.72, 0.095), []);
  const hTailGeo = useMemo(() => makeWingGeo(1.26, 0.44, 0.052), []);

  const vFinGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.32, 0);
    s.quadraticCurveTo(-0.44, 0.58, -0.05, 0.66);
    s.quadraticCurveTo(0.24, 0.62, 0.34, 0);
    s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 0.052,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.018,
      bevelSegments: 3
    });
    geo.translate(0, 0, -0.026);
    return geo;
  }, []);

  const scarfGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(0.94, 0.125, 16, 2);
    geo.translate(-0.47, 0, 0);
    return geo;
  }, []);

  // Crisp flat cel-shaded 2.5D materials + dark comic ink outline material
  const mats = useMemo(
    () => ({
      crimson: new THREE.MeshToonMaterial({ color: '#c83c35', gradientMap: toonMap }),
      ivory: new THREE.MeshToonMaterial({ color: '#fff8ec', gradientMap: toonMap }),
      ivoryWarm: new THREE.MeshToonMaterial({ color: '#f3e5cd', gradientMap: toonMap }),
      brass: new THREE.MeshToonMaterial({ color: '#e6b458', gradientMap: toonMap }),
      walnut: new THREE.MeshToonMaterial({ color: '#6b3b28', gradientMap: toonMap }),
      rubber: new THREE.MeshToonMaterial({ color: '#261e1c', gradientMap: toonMap }),
      scarf: new THREE.MeshToonMaterial({ color: '#fff4da', gradientMap: toonMap, side: THREE.DoubleSide }),
      outline: new THREE.MeshBasicMaterial({ color: '#1b1413', side: THREE.BackSide }),
      propBlur: new THREE.MeshBasicMaterial({
        color: '#fff8ec',
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        depthWrite: false
      }),
      glass: new THREE.MeshBasicMaterial({
        color: '#cfe9fa',
        transparent: true,
        opacity: 0.58
      })
    }),
    [toonMap]
  );

  const wingStrutZ = [-1.18, 1.18];
  const radialAngles = [0, 1, 2, 3, 4, 5].map((i) => (i * Math.PI * 2) / 6);

  const _rollQuat = useMemo(() => new THREE.Quaternion(), []);
  const _xAxis = useMemo(() => new THREE.Vector3(1, 0, 0), []);
  const _proj = useMemo(() => new THREE.Vector3(), []);
  const _tailLocal = useMemo(() => new THREE.Vector3(-1.55, 0.08, 0), []);

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const t = state.clock.elapsedTime;

    if (propRef.current) {
      const spinSpeed = 24 + Math.min(28, Math.abs(flightStore.velocity) * 16) + (flightStore.barrelRollActive ? 22 : 0);
      propRef.current.rotation.x += dt * spinSpeed;
    }

    // Fluttering silk scarf cleanly trailing starboard & clear of tail fin
    if (scarfRef.current) {
      const pos = scarfRef.current.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const dist = -vx;
        const waveY = Math.sin(t * 14 - dist * 6.0) * (0.03 + dist * 0.09) + dist * 0.12;
        const waveZ = 0.06 + dist * 0.24 + Math.cos(t * 10 - dist * 4.5) * (0.02 + dist * 0.08);
        pos.setZ(i, waveZ);
        const baseY = i >= pos.count / 2 ? -0.06 : 0.06;
        pos.setY(i, baseY + waveY);
      }
      pos.needsUpdate = true;
    }

    if (!rootRef.current) return;

    const aspect = size.width / Math.max(1, size.height);
    const halfH = 5.0;
    const halfW = halfH * aspect;

    const pose = computePlanePose(
      flightStore.progress,
      t,
      flightStore.pointerX,
      flightStore.pointerY,
      halfW,
      halfH,
      size.width,
      size.height
    );

    flightStore.isWiping = pose.isWiping;
    flightStore.cameraZoom = pose.cameraZoom;
    flightStore.followIntensity = pose.followIntensity;
    flightStore.followDirX = pose.followDirX;
    flightStore.followDirY = pose.followDirY;

    // On Career Path (Section 3), shrink to a TINY plane hopping from Manila -> Bangkok -> Seoul -> Manila on the globe!
    if (flightStore.globePlaneActive) {
      pose.pos.set(flightStore.globePlaneX, flightStore.globePlaneY, flightStore.globePlaneZ);
      setBasisQuaternion(
        pose.quat,
        flightStore.globePlaneDx,
        flightStore.globePlaneDy,
        flightStore.globePlaneDz,
        0,
        0,
        1
      );
      pose.scale = 0.22;
    }

    // Celebratory 360° barrel roll around forward fuselage axis when clicked!
    if (flightStore.barrelRollActive) {
      flightStore.barrelRollT += dt * 1.35;
      if (flightStore.barrelRollT >= 1) {
        flightStore.barrelRollActive = false;
        flightStore.barrelRollT = 0;
      } else {
        const ease = flightStore.barrelRollT < 0.5
          ? 2 * flightStore.barrelRollT * flightStore.barrelRollT
          : 1 - Math.pow(-2 * flightStore.barrelRollT + 2, 2) / 2;
        _rollQuat.setFromAxisAngle(_xAxis, ease * Math.PI * 2);
        pose.quat.multiply(_rollQuat);
      }
    }

    const smooth = Math.min(1, dt * 10.5);
    rootRef.current.position.lerp(pose.pos, smooth);
    rootRef.current.quaternion.slerp(pose.quat, smooth);
    const s = THREE.MathUtils.lerp(rootRef.current.scale.x, pose.scale, smooth);
    rootRef.current.scale.setScalar(s);

    // Project plane center & tail to screen pixels for live 2D contrails & click hit-testing!
    rootRef.current.updateMatrixWorld();
    _proj.copy(rootRef.current.position).project(state.camera);
    flightStore.planeScreenX = (_proj.x * 0.5 + 0.5) * size.width;
    flightStore.planeScreenY = (-_proj.y * 0.5 + 0.5) * size.height;

    _proj.copy(_tailLocal).applyMatrix4(rootRef.current.matrixWorld).project(state.camera);
    flightStore.tailScreenX = (_proj.x * 0.5 + 0.5) * size.width;
    flightStore.tailScreenY = (-_proj.y * 0.5 + 0.5) * size.height;
  });

  return (
    <group ref={rootRef} name="CelShadedBiplane25D">
      {/* 1. Crimson Fuselage + Crisp Comic Ink Outline */}
      <mesh geometry={fuselageGeo} material={mats.crimson} />
      <mesh geometry={fuselageGeo} material={mats.outline} scale={[1.022, 1.07, 1.07]} />

      {/* Contoured ivory racing stripes & tail band */}
      <mesh position={[0.42, 0.02, 0.315]} rotation={[0, 0.05, 0]} material={mats.ivory}>
        <boxGeometry args={[1.18, 0.075, 0.035]} />
      </mesh>
      <mesh position={[0.42, 0.02, -0.315]} rotation={[0, -0.05, 0]} material={mats.ivory}>
        <boxGeometry args={[1.18, 0.075, 0.035]} />
      </mesh>
      <mesh position={[-0.95, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.ivory}>
        <cylinderGeometry args={[0.205, 0.238, 0.14, 24]} />
      </mesh>

      {/* Brass radial engine cowling */}
      <mesh position={[1.22, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.brass}>
        <torusGeometry args={[0.29, 0.065, 14, 28]} />
      </mesh>
      {radialAngles.map((ang, idx) => (
        <mesh
          key={idx}
          position={[1.15, Math.cos(ang) * 0.28, Math.sin(ang) * 0.28]}
          rotation={[ang, 0, 0]}
          material={mats.rubber}
        >
          <cylinderGeometry args={[0.042, 0.042, 0.14, 10]} />
        </mesh>
      ))}

      {/* 2. Spinning Propeller + Brass Spinner */}
      <group ref={propRef} position={[1.38, 0, 0]}>
        <mesh rotation={[0, 0, -Math.PI / 2]} position={[0.08, 0, 0]} material={mats.brass}>
          <coneGeometry args={[0.14, 0.28, 20]} />
        </mesh>
        <mesh material={mats.walnut}>
          <boxGeometry args={[0.045, 1.38, 0.11]} />
        </mesh>
        <mesh position={[0, 0.64, 0]} material={mats.brass}>
          <boxGeometry args={[0.048, 0.12, 0.115]} />
        </mesh>
        <mesh position={[0, -0.64, 0]} material={mats.brass}>
          <boxGeometry args={[0.048, 0.12, 0.115]} />
        </mesh>
        <mesh rotation={[0, Math.PI / 2, 0]} material={mats.propBlur}>
          <circleGeometry args={[0.72, 32]} />
        </mesh>
      </group>

      {/* 3. Upper & Lower Ivory Wings + Ink Outlines + Roundels */}
      <group position={[0.38, 0.64, 0]}>
        <mesh geometry={upperWingGeo} material={mats.ivory} />
        <mesh geometry={upperWingGeo} material={mats.outline} scale={[1.05, 1.24, 1.018]} />
        {[-1.36, 1.36].map((zPos, i) => (
          <group key={i} position={[0, 0.15, zPos]} rotation={[-Math.PI / 2, 0, 0]}>
            <mesh material={mats.crimson}>
              <circleGeometry args={[0.25, 24]} />
            </mesh>
            <mesh position={[0, 0, 0.004]} material={mats.ivory}>
              <circleGeometry args={[0.14, 24]} />
            </mesh>
            <mesh position={[0, 0, 0.008]} material={mats.brass}>
              <circleGeometry args={[0.06, 20]} />
            </mesh>
          </group>
        ))}
      </group>

      <group position={[0.24, -0.22, 0]}>
        <mesh geometry={lowerWingGeo} material={mats.ivoryWarm} />
        <mesh geometry={lowerWingGeo} material={mats.outline} scale={[1.05, 1.24, 1.02]} />
        {[-1.15, 1.15].map((zPos, i) => (
          <group key={i} position={[0, -0.092, zPos]} rotation={[Math.PI / 2, 0, 0]}>
            <mesh material={mats.crimson}>
              <circleGeometry args={[0.22, 24]} />
            </mesh>
            <mesh position={[0, 0, 0.004]} material={mats.ivory}>
              <circleGeometry args={[0.11, 24]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* 4. Walnut Interplane & Cabane Struts */}
      {wingStrutZ.map((zPos, i) => (
        <group key={i} position={[0.31, 0.21, zPos]}>
          <mesh position={[0.16, 0, 0]} rotation={[0, 0, -0.14]} material={mats.walnut}>
            <cylinderGeometry args={[0.024, 0.024, 0.92, 8]} />
          </mesh>
          <mesh position={[-0.16, 0, 0]} rotation={[0, 0, -0.14]} material={mats.walnut}>
            <cylinderGeometry args={[0.024, 0.024, 0.92, 8]} />
          </mesh>
        </group>
      ))}
      {[-0.24, 0.24].map((zPos, i) => (
        <mesh key={i} position={[0.42, 0.42, zPos]} rotation={[zPos > 0 ? -0.18 : 0.18, 0, 0]} material={mats.walnut}>
          <cylinderGeometry args={[0.022, 0.022, 0.56, 8]} />
        </mesh>
      ))}

      {/* 5. Open Cockpit, Aviator, Brass Goggles & Silk Scarf */}
      <group position={[-0.26, 0.29, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.walnut}>
          <torusGeometry args={[0.21, 0.04, 10, 20]} />
        </mesh>
        <mesh position={[0.22, 0.09, 0]} rotation={[0, 0, 0.45]} material={mats.glass}>
          <boxGeometry args={[0.03, 0.2, 0.28]} />
        </mesh>
        <mesh position={[-0.02, 0.14, 0]} material={mats.walnut}>
          <sphereGeometry args={[0.14, 18, 18]} />
        </mesh>
        <mesh position={[0.10, 0.17, 0.055]} rotation={[0, Math.PI / 2, 0]} material={mats.brass}>
          <torusGeometry args={[0.036, 0.012, 8, 14]} />
        </mesh>
        <mesh position={[0.10, 0.17, -0.055]} rotation={[0, Math.PI / 2, 0]} material={mats.brass}>
          <torusGeometry args={[0.036, 0.012, 8, 14]} />
        </mesh>
        <mesh ref={scarfRef} position={[-0.12, 0.08, 0]} geometry={scarfGeo} material={mats.scarf} />
      </group>

      {/* 6. Tail Fin + Horizontal Stabilizer + Ink Outlines */}
      <group position={[-1.44, 0.09, 0]}>
        <mesh position={[0, 0.05, 0]} geometry={vFinGeo} material={mats.crimson} />
        <mesh position={[0, 0.05, 0]} geometry={vFinGeo} material={mats.outline} scale={[1.07, 1.07, 1.35]} />
        <mesh position={[-0.14, 0.38, 0]} rotation={[0, 0, -0.2]} material={mats.ivory}>
          <boxGeometry args={[0.085, 0.48, 0.11]} />
        </mesh>
        <mesh position={[0.02, 0.02, 0]} geometry={hTailGeo} material={mats.ivoryWarm} />
        <mesh position={[0.02, 0.02, 0]} geometry={hTailGeo} material={mats.outline} scale={[1.07, 1.32, 1.03]} />
      </group>

      {/* 7. Vintage Undercarriage */}
      <group position={[0.58, -0.46, 0]}>
        {[-0.34, 0.34].map((zPos, i) => (
          <group key={i} position={[0, 0, zPos]}>
            <mesh position={[0.06, 0.10, 0]} rotation={[0, 0, 0.22]} material={mats.walnut}>
              <cylinderGeometry args={[0.022, 0.022, 0.34, 8]} />
            </mesh>
            <mesh position={[-0.08, 0.10, 0]} rotation={[0, 0, -0.30]} material={mats.walnut}>
              <cylinderGeometry args={[0.022, 0.022, 0.35, 8]} />
            </mesh>
            <mesh position={[0, -0.08, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.rubber}>
              <cylinderGeometry args={[0.17, 0.17, 0.085, 20]} />
            </mesh>
            <mesh position={[0, -0.08, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.brass}>
              <cylinderGeometry args={[0.08, 0.08, 0.095, 16]} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, -0.08, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.walnut}>
          <cylinderGeometry args={[0.022, 0.022, 0.80, 8]} />
        </mesh>
      </group>
    </group>
  );
}
