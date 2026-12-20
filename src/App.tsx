import { useEffect, useRef, useState, useCallback } from 'react';
import Lenis from 'lenis';
import { CHAPTERS } from './data/abigail';
import { flightStore, MAX_PROGRESS } from './choreography/flightStore';
import { clamp, smoothstep, WIPE_START } from './scene/flightPaths';
import { SkyCanvas } from './scene/SkyCanvas';
import { SkyCharmsOverlay, spawnSkyCharm } from './components/SkyCharmsOverlay';
import { TopChrome, RightRailDots } from './components/ChromeNav';
import { PortfolioChapters } from './chapters/PortfolioChapters';

export default function App() {
  // Optional studio URL param (?plane-studio=front|top|rear|side) for inspecting the 3D biplane cleanly!
  const studioAngle = new URLSearchParams(window.location.search).get('plane-studio');

  const sceneRefs = useRef<(HTMLElement | null)[]>([]);
  const wipeWhisperRef = useRef<HTMLDivElement>(null);
  const bottomCueRef = useRef<HTMLDivElement>(null);

  const [activeStop, setActiveStop] = useState(0);
  const [autopilot, setAutopilot] = useState(false);
  const [inspectPlane, setInspectPlane] = useState(false);

  const flyToStop = useCallback((stopIndex: number) => {
    flightStore.autopilot = false;
    setAutopilot(false);
    flightStore.inspectPlane = false;
    setInspectPlane(false);

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const plateauOffset = stopIndex === MAX_PROGRESS ? 0 : 0.14;
    const targetY = ((stopIndex + plateauOffset) / MAX_PROGRESS) * maxScroll;
    const startY = window.scrollY;
    const dist = targetY - startY;
    const duration = Math.min(1500, Math.max(680, Math.abs(dist) * 0.35));
    const startT = performance.now();

    const step = (ts: number) => {
      const t = clamp((ts - startT) / duration, 0, 1);
      const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      window.scrollTo(0, startY + dist * ease);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, []);

  const toggleAutopilot = useCallback(() => {
    if (!flightStore.autopilot && flightStore.progress >= MAX_PROGRESS - 0.1) {
      window.scrollTo(0, 0);
    }
    flightStore.inspectPlane = false;
    setInspectPlane(false);
    flightStore.autopilot = !flightStore.autopilot;
    setAutopilot(flightStore.autopilot);
  }, []);

  const toggleInspect = useCallback(() => {
    flightStore.autopilot = false;
    setAutopilot(false);
    flightStore.inspectPlane = !flightStore.inspectPlane;
    setInspectPlane(flightStore.inspectPlane);
  }, []);

  useEffect(() => {
    if (studioAngle) return;

    // Silky Lenis inertia
    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      touchMultiplier: 1.6
    });

    let raf = 0;
    let lastTs = performance.now();
    let lastStop = -1;

    const onPointerMove = (e: PointerEvent) => {
      flightStore.pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      flightStore.pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const onWheel = () => {
      if (flightStore.autopilot) {
        flightStore.autopilot = false;
        setAutopilot(false);
      }
    };

    const onWindowClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('button, a, input, .interactive-el')) return;
      if (flightStore.inspectPlane) return;
      spawnSkyCharm(e.clientX, e.clientY);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('click', onWindowClick);

    const loop = (now: number) => {
      lenis.raf(now);
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

      if (flightStore.autopilot) {
        const nextP = flightStore.progress + dt * 0.24;
        if (nextP >= MAX_PROGRESS) {
          flightStore.autopilot = false;
          setAutopilot(false);
        } else {
          window.scrollTo(0, (nextP / MAX_PROGRESS) * maxScroll);
        }
      }

      flightStore.targetProgress = clamp((window.scrollY / maxScroll) * MAX_PROGRESS, 0, MAX_PROGRESS);
      const prev = flightStore.progress;
      flightStore.progress += (flightStore.targetProgress - flightStore.progress) * Math.min(1, dt * 8);
      flightStore.velocity = (flightStore.progress - prev) / Math.max(0.001, dt);

      const p = flightStore.progress;
      const seg = clamp(Math.floor(p), 0, MAX_PROGRESS - 1);
      const f = p >= MAX_PROGRESS ? 0 : p - seg;
      const isWiping = p < MAX_PROGRESS && f > WIPE_START;
      const w = isWiping ? smoothstep(WIPE_START, 1.0, f) : 0;

      // Sync all 8 chapter DOM scenes to the 7 directional 3D plane wipes!
      sceneRefs.current.forEach((el, idx) => {
        if (!el) return;
        let opacity = 0;
        let transform = 'translate3d(0, 14px, 0)';
        let clipPath = 'inset(0% 0% 0% 0%)';

        if (p >= MAX_PROGRESS) {
          if (idx === MAX_PROGRESS) {
            opacity = 1;
            transform = 'translate3d(0,0,0)';
          }
        } else if (!isWiping) {
          if (idx === seg) {
            opacity = 1;
            transform = 'translate3d(0,0,0)';
          }
        } else {
          const cut = Math.round(w * 100);
          if (idx === seg) {
            opacity = 1 - smoothstep(0.55, 0.96, w);
            if (seg === 0 || seg === 4 || seg === 6) {
              clipPath = `inset(0% 0% 0% ${cut}%)`;
              transform = `translate3d(${w * 34}px, 0, 0)`;
            } else if (seg === 1) {
              clipPath = `polygon(0% 0%, ${100 - cut * 1.15}% 0%, 0% ${100 - cut * 1.15}%)`;
              transform = `translate3d(${-w * 42}px, ${w * 30}px, 0) rotate(${-w * 3}deg)`;
            } else if (seg === 2) {
              clipPath = `inset(0% 0% ${cut}% 0%)`;
              transform = `translate3d(0, ${-w * 40}px, 0)`;
            } else if (seg === 3) {
              clipPath = `inset(0% ${cut}% 0% 0%)`;
              transform = `translate3d(${-w * 36}px, 0, 0)`;
            } else {
              clipPath = `inset(${cut}% 0% 0% 0%)`;
              transform = `translate3d(${w * 30}px, ${-w * 28}px, 0)`;
            }
          } else if (idx === seg + 1) {
            opacity = smoothstep(0.18, 0.72, w);
            if (seg === 0 || seg === 4 || seg === 6) {
              clipPath = `inset(0% ${100 - cut}% 0% 0%)`;
              transform = `translate3d(${(1 - w) * -28}px, 0, 0)`;
            } else if (seg === 1) {
              transform = `translate3d(${(1 - w) * 38}px, ${(1 - w) * -26}px, 0)`;
            } else if (seg === 2) {
              clipPath = `inset(${100 - cut}% 0% 0% 0%)`;
              transform = `translate3d(0, ${(1 - w) * 38}px, 0)`;
            } else if (seg === 3) {
              clipPath = `inset(0% 0% 0% ${100 - cut}%)`;
              transform = `translate3d(${(1 - w) * 34}px, 0, 0)`;
            } else {
              clipPath = `inset(0% 0% ${100 - cut}% 0%)`;
              transform = `translate3d(${(1 - w) * -28}px, ${(1 - w) * 28}px, 0)`;
            }
          }
        }

        el.style.opacity = opacity.toFixed(3);
        el.style.transform = transform;
        el.style.clipPath = clipPath;
        el.style.visibility = opacity < 0.01 ? 'hidden' : 'visible';
      });

      // Automatic dark-sky chrome inversion (chapters 5, 6, 7)
      document.body.classList.toggle('is-dark-sky', p > 4.55);

      const roundedStop = clamp(Math.round(p), 0, MAX_PROGRESS);
      if (roundedStop !== lastStop) {
        lastStop = roundedStop;
        setActiveStop(roundedStop);
      }

      if (bottomCueRef.current) {
        const ch = CHAPTERS[roundedStop];
        bottomCueRef.current.textContent = `${ch.coords} · ${ch.city} · ${ch.cameraHint}`;
      }

      if (wipeWhisperRef.current) {
        if (isWiping && w > 0.12 && w < 0.88 && CHAPTERS[seg].wipeCaption) {
          wipeWhisperRef.current.textContent = CHAPTERS[seg].wipeCaption ?? '';
          wipeWhisperRef.current.classList.add('visible');
        } else {
          wipeWhisperRef.current.classList.remove('visible');
        }
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('click', onWindowClick);
    };
  }, [studioAngle]);

  return (
    <>
      <SkyCanvas inspectPlane={inspectPlane} studioAngle={studioAngle} />
      {!studioAngle && <SkyCharmsOverlay />}

      {!studioAngle && (
        <>
          <TopChrome
            activeStop={activeStop}
            autopilot={autopilot}
            inspectPlane={inspectPlane}
            onFlyTo={flyToStop}
            onToggleAutopilot={toggleAutopilot}
            onToggleInspect={toggleInspect}
          />
          <RightRailDots activeStop={activeStop} onFlyTo={flyToStop} />

          <div ref={bottomCueRef} className="bottom-left-cue">
            14°35′ N · Manila · Hero 3/4 Nose View
          </div>
          <div ref={wipeWhisperRef} className="wipe-whisper" role="status" aria-live="polite" />

          <main className={`story-stage ${inspectPlane ? 'is-touring' : ''}`}>
            <PortfolioChapters
              sceneRefs={sceneRefs}
              onFlyTo={flyToStop}
              onToggleInspect={toggleInspect}
            />
          </main>

          {inspectPlane && (
            <div className="tour-hud">
              <span className="font-display-italic">Drag to orbit around the 3D crimson biplane · Scroll to zoom</span>
              <button
                type="button"
                className="sky-pill primary-pill"
                style={{ padding: '5px 14px', fontSize: 13 }}
                onClick={toggleInspect}
              >
                return to portfolio
              </button>
            </div>
          )}

          <div className="scroll-runway" aria-hidden="true" />
        </>
      )}
    </>
  );
}
