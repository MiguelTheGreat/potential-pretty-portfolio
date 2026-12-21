import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ABIGAIL } from '../data/abigail';
import { flightStore } from '../choreography/flightStore';
import { clamp, smoothstep } from './flightPaths';

function createToonMap(): THREE.DataTexture {
  const data = new Uint8Array([188, 188, 188, 255, 255, 255, 255, 255]);
  const tex = new THREE.DataTexture(data, 2, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Converts geographic (latDeg, lonDeg) into a 3D point on a sphere of radius R.
 * Convention: lon = 120°E faces +Z when globe rotation.y = 0.
 */
function latLonToVec3(latDeg: number, lonDeg: number, radius: number): THREE.Vector3 {
  const lat = THREE.MathUtils.degToRad(latDeg);
  const lon = THREE.MathUtils.degToRad(lonDeg - 120);
  const cosLat = Math.cos(lat);
  return new THREE.Vector3(
    radius * cosLat * Math.sin(lon),
    radius * Math.sin(lat),
    radius * cosLat * Math.cos(lon)
  );
}

/**
 * Creates a lifted 3D flight arc curve between two geographic coordinates on the globe.
 */
function buildArcGeometry(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
  radius: number,
  lift: number
): THREE.TubeGeometry {
  const a = latLonToVec3(lat1, lon1, radius);
  const b = latLonToVec3(lat2, lon2, radius);
  const mid = a.clone().add(b).multiplyScalar(0.5).normalize().multiplyScalar(radius + lift);
  const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
  return new THREE.TubeGeometry(curve, 28, 0.032, 8, false);
}

// Stylized cel-shaded landmass clusters across East & Southeast Asia (warm editorial palette)
const LAND_CLUSTERS: { lat: number; lon: number; r: number; accent?: boolean }[] = [
  // Philippines archipelago (highlighted terracotta-cream!)
  { lat: 16.5, lon: 121.0, r: 0.22, accent: true },
  { lat: 13.8, lon: 122.2, r: 0.16, accent: true },
  { lat: 10.6, lon: 123.5, r: 0.17, accent: true },
  { lat: 7.5,  lon: 125.0, r: 0.19, accent: true },
  // Thailand & Indochina peninsula
  { lat: 16.5, lon: 100.8, r: 0.30, accent: true },
  { lat: 13.5, lon: 101.2, r: 0.26, accent: true },
  { lat: 10.0, lon: 100.0, r: 0.16, accent: true },
  { lat: 14.5, lon: 105.5, r: 0.28 },
  { lat: 19.5, lon: 103.5, r: 0.32 },
  { lat: 21.0, lon: 96.5,  r: 0.34 },
  // South Korea & Korean peninsula
  { lat: 36.2, lon: 127.8, r: 0.24, accent: true },
  { lat: 38.8, lon: 126.8, r: 0.22, accent: true },
  // Japan arc
  { lat: 35.8, lon: 138.8, r: 0.24 },
  { lat: 33.2, lon: 131.5, r: 0.18 },
  { lat: 42.5, lon: 142.5, r: 0.22 },
  // Mainland East Asia (China / Taiwan)
  { lat: 23.6, lon: 121.0, r: 0.14 },
  { lat: 24.5, lon: 114.5, r: 0.44 },
  { lat: 29.5, lon: 116.5, r: 0.48 },
  { lat: 34.5, lon: 112.0, r: 0.52 },
  { lat: 40.0, lon: 116.5, r: 0.48 },
  { lat: 28.0, lon: 105.0, r: 0.46 },
  { lat: 35.0, lon: 101.0, r: 0.52 },
  // Maritime Southeast Asia (Malaysia, Borneo, Indonesia)
  { lat: 4.5,  lon: 102.0, r: 0.22 },
  { lat: 1.5,  lon: 114.0, r: 0.36 },
  { lat: -2.0, lon: 104.0, r: 0.28 },
  { lat: -6.8, lon: 110.5, r: 0.24 },
  { lat: -2.5, lon: 120.5, r: 0.22 }
];

const CITIES = [
  { id: 'manila-1', city: 'Manila',  eraIndex: 0, lat: 14.6,  lon: 121.0 },
  { id: 'bangkok',  city: 'Bangkok', eraIndex: 1, lat: 13.75, lon: 100.5 },
  { id: 'seoul',    city: 'Seoul',   eraIndex: 2, lat: 37.56, lon: 126.98 }
];

/**
 * Stylized Cel-Shaded 2.5D Rotating APAC Globe Diorama (Career Path Centerpiece).
 * Anchored PonPon-style on the right side of the viewport; smoothly rotates to face
 * Manila -> Bangkok -> Seoul -> Manila as the user scrolls or clicks city pins!
 */
export function ApacGlobeRig() {
  const outerRef = useRef<THREE.Group>(null);
  const spinRef = useRef<THREE.Group>(null);
  const { size, camera } = useThree();

  const R = 2.55;
  const toonMap = useMemo(() => createToonMap(), []);

  const mats = useMemo(
    () => ({
      ocean: new THREE.MeshToonMaterial({ color: '#8ec5e8', gradientMap: toonMap }),
      land: new THREE.MeshToonMaterial({ color: '#f9ebd2', gradientMap: toonMap }),
      landAccent: new THREE.MeshToonMaterial({ color: '#f3c3a4', gradientMap: toonMap }),
      outline: new THREE.MeshBasicMaterial({ color: '#181413', side: THREE.BackSide }),
      grid: new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.28 }),
      arc: new THREE.MeshBasicMaterial({ color: '#c23932' }),
      pin: new THREE.MeshToonMaterial({ color: '#c23932', gradientMap: toonMap }),
      pinHead: new THREE.MeshBasicMaterial({ color: '#fff6f0' })
    }),
    [toonMap]
  );

  // Curved crimson flight arcs connecting Manila -> Bangkok -> Seoul -> Manila
  const arcs = useMemo(
    () => [
      buildArcGeometry(14.6, 121.0, 13.75, 100.5, R + 0.04, 0.42),
      buildArcGeometry(13.75, 100.5, 37.56, 126.98, R + 0.04, 0.56),
      buildArcGeometry(37.56, 126.98, 14.6, 121.0, R + 0.04, 0.44)
    ],
    []
  );

  const landPositions = useMemo(
    () =>
      LAND_CLUSTERS.map((c) => {
        const pos = latLonToVec3(c.lat, c.lon, R - 0.04);
        const quat = new THREE.Quaternion().setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          pos.clone().normalize()
        );
        return { ...c, pos, quat };
      }),
    []
  );

  const cityMarkers = useMemo(
    () =>
      CITIES.map((c) => {
        const pos = latLonToVec3(c.lat, c.lon, R + 0.14);
        return { ...c, pos };
      }),
    []
  );

  const _proj = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    if (!outerRef.current || !spinRef.current) return;
    const dt = Math.min(0.05, delta);
    const p = flightStore.progress;

    // Globe lives inside Section 3 (Career Path, progress ~ 1.75 .. 2.85)
    const enter = smoothstep(1.65, 2.02, p);
    const exit = 1 - smoothstep(2.62, 2.94, p);
    const vis = clamp(enter * exit, 0, 1);

    if (vis < 0.01) {
      outerRef.current.visible = false;
      for (const pin of flightStore.globePins) pin.visible = false;
      return;
    }

    outerRef.current.visible = true;

    const aspect = size.width / Math.max(1, size.height);
    const halfH = 5.0;
    const halfW = halfH * aspect;

    // Anchor PonPon-style on the lower-right open half of the viewport!
    const anchorX = halfW * (aspect < 1.1 ? 0.0 : 0.44);
    const anchorY = aspect < 1.1 ? -halfH * 0.48 : -halfH * 0.16;
    const baseScale = clamp(Math.min(halfW, halfH) * 0.24, 0.72, 1.14);

    outerRef.current.position.set(
      anchorX + flightStore.pointerX * 0.18,
      anchorY - (1 - vis) * 3.8 + Math.sin(state.clock.elapsedTime * 1.1) * 0.08,
      -3.5
    );
    outerRef.current.scale.setScalar(baseScale * (0.65 + 0.35 * vis));

    // Rotate globe smoothly to center the active chronological career era!
    const eraIdx = clamp(flightStore.activeCareerEra, 0, ABIGAIL.career.eras.length - 1);
    const era = ABIGAIL.career.eras[eraIdx];
    const targetRotY = THREE.MathUtils.degToRad(120 - era.lon) + flightStore.pointerX * 0.14;
    const targetRotX = THREE.MathUtils.degToRad(era.lat - 12) * 0.65 + flightStore.pointerY * 0.08;

    const smooth = Math.min(1, dt * 4.8);
    spinRef.current.rotation.y = THREE.MathUtils.lerp(spinRef.current.rotation.y, targetRotY, smooth);
    spinRef.current.rotation.x = THREE.MathUtils.lerp(spinRef.current.rotation.x, targetRotX, smooth);

    // Project Manila, Bangkok, and Seoul pins into screen pixels for clickable hit-targets!
    spinRef.current.updateMatrixWorld(true);
    cityMarkers.forEach((m, idx) => {
      _proj.copy(m.pos).applyMatrix4(spinRef.current!.matrixWorld);
      const facingFront = _proj.z > -3.5;
      _proj.project(camera);
      flightStore.globePins[idx].x = (_proj.x * 0.5 + 0.5) * size.width;
      flightStore.globePins[idx].y = (-_proj.y * 0.5 + 0.5) * size.height;
      flightStore.globePins[idx].visible = vis > 0.55 && facingFront;
    });
  });

  return (
    <group ref={outerRef} visible={false} name="ApacGlobeDiorama">
      <group ref={spinRef}>
        {/* Pastel Cel-Shaded Ocean Sphere + Crisp Comic Ink Outline */}
        <mesh material={mats.ocean}>
          <sphereGeometry args={[R, 36, 36]} />
        </mesh>
        <mesh material={mats.outline} scale={1.032}>
          <sphereGeometry args={[R, 36, 36]} />
        </mesh>

        {/* Subtle flat latitude & meridian graticule rings */}
        {[-0.6, 0, 0.6].map((latY, idx) => {
          const ringR = Math.sqrt(Math.max(0.1, R * R - latY * latY * 2.2));
          return (
            <mesh key={`lat-${idx}`} position={[0, latY * 1.48, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.grid}>
              <torusGeometry args={[ringR + 0.015, 0.012, 6, 48]} />
            </mesh>
          );
        })}
        {[0, Math.PI / 3, (2 * Math.PI) / 3].map((rotY, idx) => (
          <mesh key={`lon-${idx}`} rotation={[0, rotY, 0]} material={mats.grid}>
            <torusGeometry args={[R + 0.015, 0.012, 6, 48]} />
          </mesh>
        ))}

        {/* Raised Cel-Shaded APAC Landmasses */}
        {landPositions.map((land, i) => (
          <mesh
            key={i}
            position={land.pos}
            quaternion={land.quat}
            material={land.accent ? mats.landAccent : mats.land}
          >
            <cylinderGeometry args={[land.r, land.r * 1.06, 0.16, 16]} />
          </mesh>
        ))}

        {/* Curved Crimson Flight Arcs (Manila -> Bangkok -> Seoul -> Manila) */}
        {arcs.map((geo, i) => (
          <mesh key={`arc-${i}`} geometry={geo} material={mats.arc} />
        ))}

        {/* Glowing City Pins at Manila, Bangkok, and Seoul */}
        {cityMarkers.map((c) => (
          <group key={c.id} position={c.pos}>
            <mesh material={mats.pin}>
              <sphereGeometry args={[0.14, 16, 16]} />
            </mesh>
            <mesh material={mats.outline} scale={1.24}>
              <sphereGeometry args={[0.14, 16, 16]} />
            </mesh>
            <mesh position={[0, 0, 0.08]} material={mats.pinHead}>
              <sphereGeometry args={[0.055, 12, 12]} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
