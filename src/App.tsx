import { useEffect, useRef, useState, useCallback } from 'react';
import Lenis from 'lenis';
import { SECTIONS } from './data/abigail';
import { flightStore, MAX_PROGRESS } from './choreography/flightStore';
import { clamp, smoothstep, WIPE_START, computeWipeGeometry } from './scene/flightPaths';
import { SkyCanvas } from './scene/SkyCanvas';
import { StoryWorldCanvas } from './components/StoryWorldCanvas';
import { TopChrome, RightRailDots } from './components/ChromeNav';
import { PortfolioChapters } from './chapters/PortfolioChapters';

export default function App() {
  const sceneRefs = useRef<(HTMLElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  const flyToSection = useCallback((sectionIndex: number) => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const plateauOffset = sectionIndex === MAX_PROGRESS ? 0 : 0.14;
    const targetY = ((sectionIndex + plateauOffset) / MAX_PROGRESS) * maxScroll;
    const startY = window.scrollY;
    const dist = targetY - startY;
    const duration = Math.min(1300, Math.max(600, Math.abs(dist) * 0.28));
    const startT = performance.now();

    const step = (ts: number) => {
      const t = clamp((ts - startT) / duration, 0, 1);
      const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      window.scrollTo(0, startY + dist * ease);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, []);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
      touchMultiplier: 1.5
    });

    let raf = 0;
    let lastTs = performance.now();
    let lastIdx = -1;

    const onPointerMove = (e: PointerEvent) => {
      flightStore.pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      flightStore.pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const loop = (now: number) => {
      lenis.raf(now);
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      flightStore.targetProgress = clamp((window.scrollY / maxScroll) * MAX_PROGRESS, 0, MAX_PROGRESS);
      const prev = flightStore.progress;
      flightStore.progress += (flightStore.targetProgress - flightStore.progress) * Math.min(1, dt * 8.5);
      flightStore.velocity = (flightStore.progress - prev) / Math.max(0.001, dt);

      const p = flightStore.progress;
      const seg = clamp(Math.floor(p), 0, MAX_PROGRESS - 1);
      const f = p >= MAX_PROGRESS ? 0 : p - seg;
      const isWiping = p < MAX_PROGRESS && f > WIPE_START;
      const w = isWiping ? smoothstep(WIPE_START, 1.0, f) : 0;
      const dir = SECTIONS[seg].wipeOut;

      const wipeGeom = isWiping
        ? computeWipeGeometry(dir, w, window.innerWidth, window.innerHeight)
        : null;

      sceneRefs.current.forEach((el, idx) => {
        if (!el) return;
        let opacity = 0;
        let zIndex = 1;
        let clipPath = 'none';
        let active = false;

        if (p >= MAX_PROGRESS) {
          if (idx === MAX_PROGRESS) {
            opacity = 1;
            zIndex = 2;
            active = true;
          }
        } else if (!isWiping) {
          if (idx === seg) {
            opacity = 1;
            zIndex = 2;
            active = true;
          }
        } else {
          if (idx === seg) {
            opacity = 1;
            zIndex = 1;
          } else if (idx === seg + 1 && wipeGeom) {
            opacity = 1;
            zIndex = 2;
            active = w > 0.65;
            // Exact pixel polygon locked onto the 2D cloud curtain center-line!
            clipPath = wipeGeom.clipPath;
          }
        }

        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(zIndex);
        el.style.clipPath = clipPath;
        el.style.visibility = opacity < 0.01 ? 'hidden' : 'visible';
        el.classList.toggle('is-active', active);
      });

      const rounded = clamp(Math.round(p), 0, MAX_PROGRESS);
      if (rounded !== lastIdx) {
        lastIdx = rounded;
        setActiveIndex(rounded);
      }

      const isDark = SECTIONS[rounded].dark;
      document.body.classList.toggle('is-dark-section', isDark);

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return (
    <>
      <TopChrome onJumpTop={() => flyToSection(0)} />
      <RightRailDots activeIndex={activeIndex} onFlyTo={flyToSection} />

      <main className="story-stage">
        <PortfolioChapters sceneRefs={sceneRefs} onFlyTo={flyToSection} />
      </main>

      <StoryWorldCanvas />
      <SkyCanvas />

      <div className="scroll-runway" aria-hidden="true" />
    </>
  );
}
