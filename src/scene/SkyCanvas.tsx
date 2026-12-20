import { useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { BiplaneRig } from './BiplaneRig';

/**
 * Keeps the orthographic frustum strictly locked to halfH = 5.0 and halfW = 5.0 * aspect
 * so the 2.5D plane stays crisp, symmetrical, and distortion-free at every viewport size.
 */
function OrthoFrustumSync() {
  const { camera, size } = useThree();
  useEffect(() => {
    if (camera instanceof THREE.OrthographicCamera) {
      const aspect = size.width / Math.max(1, size.height);
      const halfH = 5.0;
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
    }
  }, [camera, size]);
  return null;
}

export function SkyCanvas() {
  return (
    <div className="plane-canvas-layer" aria-hidden="true">
      <Canvas
        orthographic
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <OrthoFrustumSync />
        {/* Crisp flat-friendly lighting for cel-shaded 2.5D toon bands */}
        <ambientLight intensity={1.35} color="#ffffff" />
        <directionalLight position={[6, 8, 10]} intensity={1.4} color="#fff9ee" />
        <BiplaneRig />
      </Canvas>
    </div>
  );
}
