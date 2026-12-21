import { useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { flightStore } from '../choreography/flightStore';
import { BiplaneRig } from './BiplaneRig';
import { ApacGlobeRig } from './ApacGlobeRig';

/**
 * Smoothly updates the orthographic frustum with live Follow-Cam PoV zoom (1.0x -> 1.36x)
 * so the camera physically tracks closer onto the 2.5D biplane before wipe thresholds!
 */
function OrthoFollowCameraSync() {
  const { camera, size } = useThree();
  const smoothZoom = useRef(1);

  useFrame((_, delta) => {
    if (!(camera instanceof THREE.OrthographicCamera)) return;
    const dt = Math.min(0.05, delta);
    smoothZoom.current = THREE.MathUtils.lerp(smoothZoom.current, flightStore.cameraZoom, Math.min(1, dt * 6.5));

    const aspect = size.width / Math.max(1, size.height);
    const halfH = 5.0 / smoothZoom.current;
    const halfW = halfH * aspect;

    camera.left = -halfW;
    camera.right = halfW;
    camera.top = halfH;
    camera.bottom = -halfH;
    camera.near = -20;
    camera.far = 30;
    camera.position.set(0, 0, 10);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  });

  return null;
}

export function SkyCanvas({
  isWiping,
  isBehindText
}: {
  isWiping: boolean;
  isBehindText: boolean;
}) {
  return (
    <div
      className={`plane-canvas-layer ${isWiping ? 'is-wiping' : ''} ${!isWiping && isBehindText ? 'is-behind-text' : ''}`}
      aria-hidden="true"
    >
      <Canvas
        orthographic
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <OrthoFollowCameraSync />
        <ambientLight intensity={1.38} color="#ffffff" />
        <directionalLight position={[6, 8, 10]} intensity={1.42} color="#fff9ee" />
        <ApacGlobeRig />
        <BiplaneRig />
      </Canvas>
    </div>
  );
}
