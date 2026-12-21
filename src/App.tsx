import { useEffect, useRef, useState, useCallback } from 'react';
import Lenis from 'lenis';
import { SECTIONS } from './data/abigail';
import { flightStore, MAX_PROGRESS } from './choreography/flightStore';
import {
  clamp,
  scrollFracToProgress,
  progressToScrollFrac,
  getPhaseBreakdown,
  getDirectionNormal,
  computeWipeGeometry
} from './scene/flightPaths';
import { SkyCanvas } from './scene/SkyCanvas';
import { WorldBgCanvas, WipeCurtainCanvas } from './components/StoryWorldCanvas';
import { TopChrome, RightRailDots } from './components/ChromeNav';
import { PortfolioChapters } from './chapters/PortfolioChapters';

export default function App() {
  const backdropRefs = useRef<(HTMLDivElement | null)[]>([]);
  const sceneRefs = useRef<(HTMLElement | null)[]>([]);
  const pinBtnRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [activeCareerEra, setActiveCareerEra] = useState(0);
  const [isWipingUI, setIsWipingUI] = useState(false);
  const [isBehindTextUI, setIsBehindTextUI] = useState(false);

  const smoothScrollToProgress = useCallback((targetProg: number) => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const frac = progressToScrollFrac(targetProg);
    const targetY = frac * maxScroll;
    const startY = window.scrollY;
    const dist = targetY - startY;
    const duration = Math.min(1350, Math.max(520, Math.abs(dist) * 0.24));
    const startT = performance.now();

    const step = (ts: number) => {
      const t = clamp((ts - startT) / duration, 0, 1);
      const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      window.scrollTo(0, startY + dist * ease);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, []);

  const flyToSection = useCallback(
    (sectionIndex: number) => {
      const offset = sectionIndex === MAX_PROGRESS ? 0 : 0.08;
      smoothScrollToProgress(sectionIndex + offset);
    },
    [smoothScrollToProgress]
  );

  // Jump cleanly to any of the 4 chronological Career Globe eras (0..3) inside Section 3 (progress 2.0..2.54)
  const selectCareerEra = useCallback(
    (eraIdx: number) => {
      const targetP = 2.0 + ((eraIdx + 0.5) / 4) * 0.54;
      smoothScrollToProgress(targetP);
    },
    [smoothScrollToProgress]
  );

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      touchMultiplier: 1.5
    });

    let raf = 0;
    let lastTs = performance.now();
    let lastIdx = -1;
    let lastEra = -1;
    let lastWiping = false;

    const onPointerMove = (e: PointerEvent) => {
      flightStore.pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      flightStore.pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const loop = (now: number) => {
      lenis.raf(now);
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const w = window.innerWidth;
      const h = window.innerHeight;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - h);
      const scrollFrac = clamp(window.scrollY / maxScroll, 0, 1);

      flightStore.targetProgress = scrollFracToProgress(scrollFrac);
      const prev = flightStore.progress;
      flightStore.progress += (flightStore.targetProgress - flightStore.progress) * Math.min(1, dt * 8.2);
      flightStore.velocity = (flightStore.progress - prev) / Math.max(0.001, dt);

      const p = flightStore.progress;
      const pb = getPhaseBreakdown(p);

      // Update active Career Path Globe era (0..3 across Section 3's cruise window)
      if (pb.seg === 2) {
        const era = clamp(Math.floor(pb.cruiseT * 4), 0, 3);
        flightStore.activeCareerEra = era;
        if (era !== lastEra) {
          lastEra = era;
          setActiveCareerEra(era);
        }
      }

      const wipeGeom =
        pb.phase === 'wipe' ? computeWipeGeometry(pb.wipeDir, pb.wipeT, w, h) : null;

      // During Ghibli Wing-to-Wing Follow-Cam, outgoing typography physically pans smoothly off-frame!
      const dirNorm = getDirectionNormal(pb.wipeDir, w, h);
      const panDist = pb.phase === 'follow' ? pb.followT * pb.followT * Math.min(w, h) * 0.42 : 0;
      const followFade = pb.phase === 'follow' ? 1 - pb.followT * 0.65 : 1;

      // 1. Sync Flat Solid Section Backdrops (z:1) + Transparent Editorial Scenes (z:18)
      SECTIONS.forEach((_, idx) => {
        const bgEl = backdropRefs.current[idx];
        const scEl = sceneRefs.current[idx];

        let bgOp = 0;
        let bgZ = 1;
        let bgClip = 'none';

        let scOp = 0;
        let scZ = 1;
        let scClip = 'none';
        let scTransform = 'translate3d(0, 0, 0)';
        let active = false;

        if (p >= MAX_PROGRESS - 0.015) {
          if (idx === MAX_PROGRESS) {
            bgOp = 1; bgZ = 2;
            scOp = 1; scZ = 2; active = true;
          }
        } else if (pb.phase === 'cruise') {
          if (idx === pb.seg) {
            bgOp = 1; bgZ = 2;
            scOp = 1; scZ = 2; active = true;
          }
        } else if (pb.phase === 'follow') {
          if (idx === pb.seg) {
            bgOp = 1; bgZ = 2;
            scOp = followFade;
            scZ = 2;
            active = true;
            // Pan outgoing content smoothly opposite the biplane's flight vector!
            scTransform = `translate3d(${(-dirNorm.nx * panDist).toFixed(1)}px, ${(-dirNorm.ny * panDist).toFixed(1)}px, 0)`;
          }
        } else {
          // Wipe phase: outgoing clipped strictly AHEAD of clouds, incoming clipped strictly BEHIND clouds!
          // ZERO double-exposed text overlap EVER!
          if (idx === pb.seg && wipeGeom) {
            bgOp = 1; bgZ = 1;
            scOp = pb.hasFollowCam ? 0.35 * (1 - pb.wipeT) : 1;
            scZ = 1;
            scClip = wipeGeom.outgoingClipPath;
            if (pb.hasFollowCam) {
              scTransform = `translate3d(${(-dirNorm.nx * Math.min(w, h) * 0.42).toFixed(1)}px, ${(-dirNorm.ny * Math.min(w, h) * 0.42).toFixed(1)}px, 0)`;
            }
          } else if (idx === pb.seg + 1 && wipeGeom) {
            bgOp = 1; bgZ = 2; bgClip = wipeGeom.incomingClipPath;
            scOp = 1; scZ = 2; scClip = wipeGeom.incomingClipPath;
            active = pb.wipeT > 0.65;
          }
        }

        if (bgEl) {
          bgEl.style.opacity = bgOp.toFixed(3);
          bgEl.style.zIndex = String(bgZ);
          bgEl.style.clipPath = bgClip;
          bgEl.style.visibility = bgOp < 0.01 ? 'hidden' : 'visible';
        }
        if (scEl) {
          scEl.style.opacity = scOp.toFixed(3);
          scEl.style.zIndex = String(scZ);
          scEl.style.clipPath = scClip;
          scEl.style.transform = scTransform;
          scEl.style.visibility = scOp < 0.01 ? 'hidden' : 'visible';
          scEl.classList.toggle('is-active', active);
        }
      });

      // 2. Sync clickable Manila/Bangkok/Seoul pin overlays on the 2.5D APAC Globe!
      flightStore.globePins.forEach((pin, i) => {
        const btn = pinBtnRefs.current[i];
        if (!btn) return;
        if (pin.visible && pb.seg === 2 && pb.phase === 'cruise') {
          btn.style.display = 'block';
          btn.style.left = `${pin.x.toFixed(1)}px`;
          btn.style.top = `${pin.y.toFixed(1)}px`;
        } else {
          btn.style.display = 'none';
        }
      });

      const wipingNow = pb.phase === 'wipe' && p < MAX_PROGRESS - 0.015;
      if (wipingNow !== lastWiping) {
        lastWiping = wipingNow;
        setIsWipingUI(wipingNow);
      }

      // Softly fade the plane ONLY if it briefly crosses behind headings or dense copy during cruise
      const px = flightStore.planeScreenX;
      const py = flightStore.planeScreenY;
      const inTopWinsOpenSky = pb.seg === 6 && px > w * 0.56 && py < h * 0.36;
      const behindTextNow =
        pb.phase === 'cruise' &&
        !flightStore.globePlaneActive &&
        !inTopWinsOpenSky &&
        pb.seg !== 0 &&
        pb.seg !== 9 &&
        px > w * 0.06 &&
        px < w * 0.88 &&
        py > h * 0.11 &&
        py < h * 0.82;
      setIsBehindTextUI((prevVal) => (prevVal === behindTextNow ? prevVal : behindTextNow));

      const rounded = clamp(Math.round(p), 0, MAX_PROGRESS);
      if (rounded !== lastIdx) {
        lastIdx = rounded;
        setActiveIndex(rounded);
      }

      document.body.classList.toggle('is-dark-section', SECTIONS[rounded].dark);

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
      {/* Layer 1 (z:1): Flat Solid Section Backdrops (Zero Gradients!) */}
      <div className="backdrop-stage" aria-hidden="true">
        {SECTIONS.map((sec, idx) => (
          <div
            key={sec.id}
            ref={(el) => { backdropRefs.current[idx] = el; }}
            className="backdrop-slice"
            style={{ background: sec.bg }}
          />
        ))}
      </div>

      {/* Layer 2 (z:6): Lived-In Flat 2D World, Animated Editorial Vignettes & Live Contrails */}
      <WorldBgCanvas />

      {/* Layer 3 (z:10 behind text / z:30 during cloud wipe): 2.5D Biplane & Rotating APAC Globe */}
      <SkyCanvas isWiping={isWipingUI} isBehindText={isBehindTextUI} />

      {/* Layer 4 (z:18): Transparent PonPon x GenieStudio Editorial Content */}
      <main className="story-stage">
        <PortfolioChapters
          sceneRefs={sceneRefs}
          activeCareerEra={activeCareerEra}
          onFlyTo={flyToSection}
          onSelectEra={selectCareerEra}
        />
      </main>

      {/* Clickable transparent hit-targets over Manila, Bangkok, and Seoul pins on the 2.5D Globe */}
      {flightStore.globePins.map((pin, idx) => (
        <button
          key={pin.id}
          ref={(el) => { pinBtnRefs.current[idx] = el; }}
          type="button"
          className="globe-pin-hit"
          style={{ display: 'none' }}
          onClick={() => selectCareerEra(pin.eraIndex)}
          aria-label={`Rotate globe to ${pin.city}`}
          title={pin.city}
        />
      ))}

      {/* Layer 5 (z:26): Foreground Pixel-Exact Unified 2D Cloud-Curtain Wipe */}
      <WipeCurtainCanvas />

      {/* Layer 6 (z:40): Centered Stacked 'abigail / abad' Wordmark + Unlabeled Right-Edge Dots */}
      <TopChrome onJumpTop={() => flyToSection(0)} />
      <RightRailDots activeIndex={activeIndex} onFlyTo={flyToSection} />

      <div className="scroll-runway" aria-hidden="true" />
    </>
  );
}
