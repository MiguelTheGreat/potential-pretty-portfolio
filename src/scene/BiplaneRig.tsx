import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { flightStore } from '../choreography/flightStore';
import { computeFlightKinematics } from './flightPaths';

interface BiplaneRigProps {
  studioAngle?: string | null;
}

/**
 * Sculpted 3D Vintage Crimson-and-Ivory Biplane designed to look rich & charming
 * from EVERY angle: Front 3/4, Top-Down Planform, Rear Chase-Cam, Belly-Up Flyover,
 * Wingtip Cockpit Close-Up, and 360° Orbital Inspection.
 *
 * Local coordinate convention:
 *   +X = Nose / Forward flight direction
 *   +Y = Up (upper wing & tail fin)
 *   +Z = Right wingtip (starboard)
 */
export function BiplaneRig({ studioAngle }: BiplaneRigProps) {
  const rootRef = useRef<THREE.Group>(null);
  const propRef = useRef<THREE.Group>(null);
  const scarfRef = useRef<THREE.Mesh>(null);
  const celebRef = useRef<THREE.Group>(null);

  // 1. Sculpted LatheGeometry tapered vintage fuselage (oriented along +X)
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
    // Rotate so Lathe's +Y axis points along +X (nose forward)
    geo.rotateZ(-Math.PI / 2);
    // Slightly flatten top/bottom into a charming oval vintage fuselage
    geo.scale(1, 0.96, 0.88);
    return geo;
  }, []);

  // 2. Sculpted airfoil wing geometry (extruded with smooth bevels along Z span)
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
      bevelThickness: 0.08,
      bevelSize: 0.06,
      bevelSegments: 5,
      curveSegments: 16
    });
    geo.translate(0, 0, -span / 2);
    return geo;
  };

  const upperWingGeo = useMemo(() => makeWingGeo(3.65, 0.84, 0.11), []);
  const lowerWingGeo = useMemo(() => makeWingGeo(3.15, 0.74, 0.10), []);
  const hTailGeo = useMemo(() => makeWingGeo(1.26, 0.44, 0.055), []);

  // 3. Sculpted vertical tail fin
  const vFinGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.32, 0);
    s.quadraticCurveTo(-0.44, 0.58, -0.05, 0.66);
    s.quadraticCurveTo(0.24, 0.62, 0.34, 0);
    s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 0.055,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 4
    });
    geo.translate(0, 0, -0.0275);
    return geo;
  }, []);

  // 4. Live-animated silk scarf geometry (billows cleanly behind & slightly starboard of cockpit, clear of tail fin!)
  const scarfGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(0.96, 0.125, 16, 2);
    geo.translate(-0.48, 0, 0);
    return geo;
  }, []);

  // Shared tactile gouache-lacquer materials
  const mats = useMemo(
    () => ({
      crimson: new THREE.MeshStandardMaterial({
        color: '#c93c35',
        roughness: 0.34,
        metalness: 0.12
      }),
      crimsonDark: new THREE.MeshStandardMaterial({
        color: '#8f221e',
        roughness: 0.45,
        metalness: 0.1
      }),
      ivory: new THREE.MeshStandardMaterial({
        color: '#fbf3e2',
        roughness: 0.46,
        metalness: 0.04
      }),
      ivoryWarm: new THREE.MeshStandardMaterial({
        color: '#efe1c6',
        roughness: 0.52,
        metalness: 0.04
      }),
      brass: new THREE.MeshStandardMaterial({
        color: '#e5b35c',
        roughness: 0.25,
        metalness: 0.72
      }),
      walnut: new THREE.MeshStandardMaterial({
        color: '#6b3b28',
        roughness: 0.62,
        metalness: 0.05
      }),
      rubber: new THREE.MeshStandardMaterial({
        color: '#28201e',
        roughness: 0.85,
        metalness: 0.05
      }),
      scarf: new THREE.MeshStandardMaterial({
        color: '#fff4da',
        roughness: 0.6,
        side: THREE.DoubleSide
      }),
      propBlur: new THREE.MeshBasicMaterial({
        color: '#fff7e6',
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        depthWrite: false
      }),
      glass: new THREE.MeshStandardMaterial({
        color: '#d8f1ff',
        roughness: 0.12,
        metalness: 0.2,
        transparent: true,
        opacity: 0.6
      })
    }),
    []
  );

  // Reusable strut positions
  const wingStrutZ = [-1.18, 1.18];
  const radialAngles = [0, 1, 2, 3, 4, 5].map((i) => (i * Math.PI * 2) / 6);

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const t = state.clock.elapsedTime;

    // Spin propeller rapidly (accelerates with scroll velocity!)
    if (propRef.current) {
      const spinSpeed = 24 + Math.min(28, Math.abs(flightStore.velocity) * 18);
      propRef.current.rotation.x += dt * spinSpeed;
    }

    // Wave fluttering silk scarf cleanly trailing starboard & upward—never clipping the tail fin!
    if (scarfRef.current) {
      const pos = scarfRef.current.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i); // 0 down to -0.96
        const dist = -vx;
        const waveY = Math.sin(t * 14 - dist * 6.0) * (0.03 + dist * 0.10) + dist * 0.12;
        const waveZ = 0.06 + dist * 0.24 + Math.cos(t * 10 - dist * 4.5) * (0.02 + dist * 0.09);
        pos.setZ(i, waveZ);
        const baseY = i >= pos.count / 2 ? -0.06 : 0.06;
        pos.setY(i, baseY + waveY);
      }
      pos.needsUpdate = true;
    }

    if (!rootRef.current) return;

    // Studio inspection mode (for taking clean multi-angle screenshots or OrbitControls tour)
    if (studioAngle || flightStore.inspectPlane) {
      rootRef.current.position.set(0, Math.sin(t * 1.4) * 0.06, 0);
      rootRef.current.rotation.set(0, 0, Math.sin(t * 1.1) * 0.03);
      rootRef.current.scale.setScalar(1.32);
      return;
    }

    // Normal continuous scrollytelling flight choreography
    const kin = computeFlightKinematics(
      flightStore.progress,
      t,
      flightStore.pointerX,
      flightStore.pointerY,
      flightStore.velocity
    );

    const smooth = Math.min(1, dt * 8.5);
    rootRef.current.position.lerp(kin.planePos, smooth);
    rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, kin.planeRot.x, smooth);
    rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, kin.planeRot.y, smooth);
    rootRef.current.rotation.z = THREE.MathUtils.lerp(rootRef.current.rotation.z, kin.planeRot.z, smooth);
    const curS = THREE.MathUtils.lerp(rootRef.current.scale.x, kin.planeScale, smooth);
    rootRef.current.scale.setScalar(curS);

    // Subtle camera breathing
    state.camera.position.lerp(kin.camPos, Math.min(1, dt * 5));
    state.camera.lookAt(kin.camLookAt);

    // Celebratory sunset flyby bonus maneuver
    if (flightStore.celebrationActive) {
      flightStore.celebrationT += dt * 0.45;
      if (flightStore.celebrationT >= 1) {
        flightStore.celebrationActive = false;
      } else if (celebRef.current) {
        const cw = flightStore.celebrationT;
        celebRef.current.visible = true;
        celebRef.current.position.set(
          THREE.MathUtils.lerp(-10, 10, cw),
          1.4 + Math.sin(cw * Math.PI * 2) * 1.8,
          3.4
        );
        celebRef.current.rotation.set(cw * Math.PI * 2, 0.15, Math.cos(cw * Math.PI * 2) * 0.35);
      }
    } else if (celebRef.current) {
      celebRef.current.visible = false;
    }
  });

  return (
    <>
      <group ref={rootRef} name="HeroVintageBiplane">
        {/* 1. Sculpted Crimson Lacquer Fuselage */}
        <mesh geometry={fuselageGeo} material={mats.crimson} castShadow receiveShadow />

        {/* Contoured ivory racing band hugging the cylindrical forward fuselage (zero gap from top view!) */}
        <mesh position={[0.42, 0.02, 0.315]} rotation={[0, 0.05, 0]} material={mats.ivory}>
          <boxGeometry args={[1.18, 0.075, 0.035]} />
        </mesh>
        <mesh position={[0.42, 0.02, -0.315]} rotation={[0, -0.05, 0]} material={mats.ivory}>
          <boxGeometry args={[1.18, 0.075, 0.035]} />
        </mesh>
        {/* Tail-cone ivory accent band wrapped smoothly around fuselage */}
        <mesh position={[-0.95, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.ivory}>
          <cylinderGeometry args={[0.205, 0.238, 0.14, 24]} />
        </mesh>

        {/* Brushed Brass Engine Cowling Ring + Radial Cylinders */}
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

        {/* 2. Spinning Propeller Assembly + Brass Nose Spinner */}
        <group ref={propRef} position={[1.38, 0, 0]}>
          {/* Brass spinner cone */}
          <mesh rotation={[0, 0, -Math.PI / 2]} position={[0.08, 0, 0]} material={mats.brass}>
            <coneGeometry args={[0.14, 0.28, 20]} />
          </mesh>
          {/* Twin carved walnut propeller blades */}
          <mesh material={mats.walnut}>
            <boxGeometry args={[0.045, 1.38, 0.11]} />
          </mesh>
          {/* Brass blade tips */}
          <mesh position={[0, 0.64, 0]} material={mats.brass}>
            <boxGeometry args={[0.048, 0.12, 0.115]} />
          </mesh>
          <mesh position={[0, -0.64, 0]} material={mats.brass}>
            <boxGeometry args={[0.048, 0.12, 0.115]} />
          </mesh>
          {/* Translucent motion-blur disc */}
          <mesh rotation={[0, Math.PI / 2, 0]} material={mats.propBlur}>
            <circleGeometry args={[0.72, 32]} />
          </mesh>
        </group>

        {/* 3. Upper & Lower Ivory Airfoil Wings + Wingtip Roundels (Top & Bottom!) */}
        <group position={[0.38, 0.64, 0]}>
          <mesh geometry={upperWingGeo} material={mats.ivory} castShadow receiveShadow />
          {/* Crimson & Ivory Wingtip Roundels on Upper Wing (Top surface!) */}
          {[-1.38, 1.38].map((zPos, i) => (
            <group key={i} position={[0, 0.148, zPos]} rotation={[-Math.PI / 2, 0, 0]}>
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
          <mesh geometry={lowerWingGeo} material={mats.ivoryWarm} castShadow receiveShadow />
          {/* Under-wing Crimson Roundels (visible in Belly-Up Flyover!) */}
          {[-1.16, 1.16].map((zPos, i) => (
            <group key={i} position={[0, -0.09, zPos]} rotation={[Math.PI / 2, 0, 0]}>
              <mesh material={mats.crimson}>
                <circleGeometry args={[0.22, 24]} />
              </mesh>
              <mesh position={[0, 0, 0.004]} material={mats.ivory}>
                <circleGeometry args={[0.11, 24]} />
              </mesh>
            </group>
          ))}
        </group>

        {/* 4. Walnut Interplane Struts & Center Cabane Struts */}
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
        {/* Cabane struts linking forward fuselage to upper wing */}
        {[-0.24, 0.24].map((zPos, i) => (
          <mesh key={i} position={[0.42, 0.42, zPos]} rotation={[zPos > 0 ? -0.18 : 0.18, 0, 0]} material={mats.walnut}>
            <cylinderGeometry args={[0.022, 0.022, 0.56, 8]} />
          </mesh>
        ))}

        {/* 5. Open Cockpit, Glass Windscreen, Charming Aviator & Fluttering Silk Scarf */}
        <group position={[-0.26, 0.29, 0]}>
          {/* Leather cockpit rim */}
          <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.walnut}>
            <torusGeometry args={[0.21, 0.04, 10, 20]} />
          </mesh>
          {/* Curved glass windscreen */}
          <mesh position={[0.22, 0.09, 0]} rotation={[0, 0, 0.45]} material={mats.glass}>
            <boxGeometry args={[0.03, 0.2, 0.28]} />
          </mesh>
          {/* Aviator head & leather cap */}
          <mesh position={[-0.02, 0.14, 0]} material={mats.walnut}>
            <sphereGeometry args={[0.14, 18, 18]} />
          </mesh>
          {/* Brass aviation goggles */}
          <mesh position={[0.10, 0.17, 0.055]} rotation={[0, Math.PI / 2, 0]} material={mats.brass}>
            <torusGeometry args={[0.036, 0.012, 8, 14]} />
          </mesh>
          <mesh position={[0.10, 0.17, -0.055]} rotation={[0, Math.PI / 2, 0]} material={mats.brass}>
            <torusGeometry args={[0.036, 0.012, 8, 14]} />
          </mesh>
          {/* Live Vertex-Animated Fluttering Silk Scarf */}
          <mesh ref={scarfRef} position={[-0.12, 0.08, 0]} geometry={scarfGeo} material={mats.scarf} />
        </group>

        {/* 6. Tail Fin, Ivory Rudder Stripe & Horizontal Stabilizer */}
        <group position={[-1.44, 0.09, 0]}>
          <mesh position={[0, 0.05, 0]} geometry={vFinGeo} material={mats.crimson} castShadow />
          <mesh position={[-0.14, 0.38, 0]} rotation={[0, 0, -0.2]} material={mats.ivory}>
            <boxGeometry args={[0.085, 0.48, 0.11]} />
          </mesh>
          <mesh position={[0.02, 0.02, 0]} geometry={hTailGeo} material={mats.ivoryWarm} castShadow />
        </group>

        {/* 7. Vintage Landing Gear (V-struts tucked cleanly beneath wing, Axle, Rubber Tires & Brass Hubcaps) */}
        <group position={[0.58, -0.46, 0]}>
          {[-0.34, 0.34].map((zPos, i) => (
            <group key={i} position={[0, 0, zPos]}>
              <mesh position={[0.06, 0.10, 0]} rotation={[0, 0, 0.22]} material={mats.walnut}>
                <cylinderGeometry args={[0.022, 0.022, 0.34, 8]} />
              </mesh>
              <mesh position={[-0.08, 0.10, 0]} rotation={[0, 0, -0.30]} material={mats.walnut}>
                <cylinderGeometry args={[0.022, 0.022, 0.35, 8]} />
              </mesh>
              {/* Rubber Tire */}
              <mesh position={[0, -0.08, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.rubber}>
                <cylinderGeometry args={[0.17, 0.17, 0.085, 20]} />
              </mesh>
              {/* Brass Hubcap */}
              <mesh position={[0, -0.08, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.brass}>
                <cylinderGeometry args={[0.08, 0.08, 0.095, 16]} />
              </mesh>
            </group>
          ))}
          {/* Axle bar */}
          <mesh position={[0, -0.08, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.walnut}>
            <cylinderGeometry args={[0.022, 0.022, 0.82, 8]} />
          </mesh>
        </group>
      </group>

      {/* Optional Celebratory Flyby Twin Silhouette */}
      <group ref={celebRef} visible={false} scale={0.9}>
        <mesh geometry={fuselageGeo} material={mats.crimson} />
        <mesh position={[0.38, 0.64, 0]} geometry={upperWingGeo} material={mats.ivory} />
        <mesh position={[0.24, -0.22, 0]} geometry={lowerWingGeo} material={mats.ivoryWarm} />
        <mesh position={[-1.46, 0.08, 0]} geometry={vFinGeo} material={mats.crimson} />
      </group>
    </>
  );
}
