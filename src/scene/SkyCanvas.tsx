import { useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { SkyDome } from './SkyDome';
import { BiplaneRig } from './BiplaneRig';
import { CloudWipeSystem } from './CloudWipeSystem';

interface SkyCanvasProps {
  inspectPlane: boolean;
  studioAngle: string | null;
}

function StudioCameraRig({ studioAngle }: { studioAngle: string | null }) {
  const { camera } = useThree();
  useEffect(() => {
    if (!studioAngle) return;
    if (studioAngle === 'front') {
      camera.position.set(5.2, 1.5, 4.4);
    } else if (studioAngle === 'top') {
      camera.position.set(0.2, 8.6, 0.9);
    } else if (studioAngle === 'rear') {
      camera.position.set(-5.2, 1.8, 3.4);
    } else {
      camera.position.set(0.2, 1.0, 6.8);
    }
    camera.lookAt(0, 0.1, 0);
  }, [camera, studioAngle]);
  return null;
}

export function SkyCanvas({ inspectPlane, studioAngle }: SkyCanvasProps) {
  return (
    <div className="sky-canvas-layer">
      <Canvas
        dpr={[1, 2]}
        camera={{ fov: 40, position: [0, 0, 12.5], near: 0.1, far: 100 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <SkyDome />

        {/* Warm storybook sunlit lighting */}
        <hemisphereLight args={['#fff8ee', '#b88476', 1.15]} />
        <directionalLight position={[8, 10, 9]} intensity={1.75} color="#fff3dc" />
        <directionalLight position={[-7, -4, 6]} intensity={0.65} color="#ffd0bc" />

        <CloudWipeSystem hideWipes={Boolean(studioAngle || inspectPlane)} />
        <BiplaneRig studioAngle={studioAngle} />

        <StudioCameraRig studioAngle={studioAngle} />
        {(inspectPlane || Boolean(studioAngle)) && (
          <OrbitControls
            enablePan={false}
            enableZoom={true}
            minDistance={3.2}
            maxDistance={12}
            autoRotate={inspectPlane && !studioAngle}
            autoRotateSpeed={1.2}
          />
        )}
      </Canvas>
    </div>
  );
}
