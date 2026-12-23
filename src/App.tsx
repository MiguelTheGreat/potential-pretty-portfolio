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
import { EditorialLightbox, type LightboxItem } from './components/EditorialLightbox';

function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(query).matches : false
  );

  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = (e: MediaQueryListEvent) => setMatches(e.matches);
    setMatches(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);

  return matches;
}

export default function App() {
  const backdropRefs = useRef<(HTMLDivElement | null)[]>([]);
  const sceneRefs = useRef<(HTMLElement | null)[]>([]);
  const pinBtnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const isMobile = useMediaQuery('(max-width: 820px)');
  const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const isFlowMode = isMobile || prefersReducedMotion;

  const [activeIndex, setActiveIndex] = useState(0);
  const [activeCareerEra, setActiveCareerEra] = useState(0);
  const [isWipingUI, setIsWipingUI] = useState(false);
  const [isBehindTextUI, setIsBehindTextUI] = useState(false);
  const [lightboxState, setLightboxState] = useState<{ items: LightboxItem[]; index: number }>({
    items: [],
    index: -1
  });

  const isLightboxOpen = lightboxState.items.length > 0 && lightboxState.index >= 0;

  // Toggle body flow-mode class cleanly for CSS responsive/reduced-motion editorial layout
  useEffect(() => {
    document.body.classList.toggle('is-flow-mode', isFlowMode);
    document.body.classList.toggle('is-reduced-motion', prefersReducedMotion);
    return () => {
      document.body.classList.remove('is-flow-mode', 'is-reduced-motion');
    };
  }, [isFlowMode, prefersReducedMotion]);

  // Pause Lenis inertia cleanly while inspecting artifacts in the lightbox
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (isLightboxOpen) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [isLightboxOpen]);

  const smoothScrollToProgress = useCallback(
    (targetProg: number) => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const frac = progressToScrollFrac(targetProg);
      const targetY = frac * maxScroll;

      if (lenisRef.current) {
        const dist = Math.abs(targetY - window.scrollY);
        const duration = clamp(dist * 0.00028, 0.55, 1.25);
        lenisRef.current.scrollTo(targetY, { duration });
      } else {
        window.scrollTo({
          top: targetY,
          behavior: prefersReducedMotion ? 'auto' : 'smooth'
        });
      }
    },
    [prefersReducedMotion]
  );

  const flyToSection = useCallback(
    (sectionIndex: number) => {
      const clampedIdx = clamp(sectionIndex, 0, MAX_PROGRESS);
      if (isFlowMode) {
        const el = sceneRefs.current[clampedIdx];
        if (el) {
          el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
        }
        setActiveIndex(clampedIdx);
        return;
      }
      const offset = clampedIdx === MAX_PROGRESS ? 0 : 0.08;
      smoothScrollToProgress(clampedIdx + offset);
    },
    [isFlowMode, prefersReducedMotion, smoothScrollToProgress]
  );

  // Jump cleanly to any of the 4 chronological Career Globe eras (0..3) inside Section 3 (progress 2.0..2.54)
  const selectCareerEra = useCallback(
    (eraIdx: number) => {
      const clampedEra = clamp(eraIdx, 0, 3);
      if (isFlowMode) {
        setActiveCareerEra(clampedEra);
        return;
      }
      const targetP = 2.0 + ((clampedEra + 0.5) / 4) * 0.54;
      smoothScrollToProgress(targetP);
    },
    [isFlowMode, smoothScrollToProgress]
  );

  const openLightbox = useCallback((items: LightboxItem[], startIndex = 0) => {
    setLightboxState({ items, index: startIndex });
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxState({ items: [], index: -1 });
  }, []);

  // Keyboard chapter stepping (ArrowDown/Up, PageDown/Up, Home/End, Left/Right on Career Globe)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isLightboxOpen) return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest('input, textarea, select, [contenteditable="true"]')) return;

      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        if (!isFlowMode) {
          e.preventDefault();
          flyToSection(activeIndex + 1);
        }
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        if (!isFlowMode) {
          e.preventDefault();
          flyToSection(activeIndex - 1);
        }
      } else if (e.key === 'Home') {
        e.preventDefault();
        flyToSection(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        flyToSection(MAX_PROGRESS);
      } else if (activeIndex === 2 && !prefersReducedMotion) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          selectCareerEra(activeCareerEra + 1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          selectCareerEra(activeCareerEra - 1);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, activeCareerEra, flyToSection, selectCareerEra, isLightboxOpen, isFlowMode, prefersReducedMotion]);

  // Native Flow Mode (Mobile <= 820px or prefers-reduced-motion: reduce)
  useEffect(() => {
    if (!isFlowMode) return;

    // Reset any desktop inline styles on scenes & apply solid backgrounds directly
    SECTIONS.forEach((sec, idx) => {
      const scEl = sceneRefs.current[idx];
      if (!scEl) return;
      scEl.style.opacity = '';
      scEl.style.zIndex = '';
      scEl.style.clipPath = '';
      scEl.style.transform = '';
      scEl.style.visibility = '';
      scEl.style.background = sec.bg;
      scEl.classList.add('is-active');
    });

    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const frac = clamp(window.scrollY / maxScroll, 0, 1);
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${frac.toFixed(4)})`;
      }

      const midY = window.innerHeight * 0.42;
      let bestIdx = 0;
      let bestDist = Infinity;
      sceneRefs.current.forEach((el, idx) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const centerDist = Math.abs(rect.top + rect.height * 0.35 - midY);
        if (centerDist < bestDist) {
          bestDist = centerDist;
          bestIdx = idx;
        }
      });
      setActiveIndex(bestIdx);
      document.body.classList.toggle('is-dark-section', SECTIONS[bestIdx].dark);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      SECTIONS.forEach((_, idx) => {
        const scEl = sceneRefs.current[idx];
        if (scEl) scEl.style.background = '';
      });
    };
  }, [isFlowMode]);

  // Desktop 2.5D Scrollytelling Cinema Loop
  useEffect(() => {
    if (isFlowMode) return;

    const lenis = new Lenis({
      duration: 1.08,
      smoothWheel: true,
      touchMultiplier: 1.4
    });
    lenisRef.current = lenis;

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
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const w = window.innerWidth;
      const h = window.innerHeight;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - h);
      const scrollFrac = clamp(window.scrollY / maxScroll, 0, 1);

      flightStore.targetProgress = scrollFracToProgress(scrollFrac);
      const prev = flightStore.progress;
      const damp = 1 - Math.exp(-8.5 * dt);
      flightStore.progress += (flightStore.targetProgress - flightStore.progress) * damp;
      flightStore.velocity = (flightStore.progress - prev) / dt;

      const p = flightStore.progress;
      const pb = getPhaseBreakdown(p);

      // Update whisper-quiet top reading-progress hairline
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${clamp(p / MAX_PROGRESS, 0, 1).toFixed(4)})`;
      }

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
      const cruiseDepthNorm = ((pb.cruiseT - 0.5) * 2).toFixed(3);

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
            scTransform = `translate3d(${(-dirNorm.nx * panDist).toFixed(1)}px, ${(-dirNorm.ny * panDist).toFixed(1)}px, 0)`;
          }
        } else {
          // Wipe phase: outgoing clipped strictly AHEAD of clouds, incoming clipped strictly BEHIND clouds!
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
            active = pb.wipeT > 0.58;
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
          if (idx === pb.seg && pb.phase === 'cruise') {
            scEl.style.setProperty('--cruise-t', cruiseDepthNorm);
          } else {
            scEl.style.setProperty('--cruise-t', '0');
          }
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
          const isCurrentCity =
            flightStore.activeCareerEra === pin.eraIndex ||
            (pin.id === 'manila-2' && flightStore.activeCareerEra === 3);
          btn.classList.toggle('is-active-pin', isCurrentCity);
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
      lenisRef.current = null;
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [isFlowMode]);

  return (
    <>
      {!isFlowMode && (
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
        </>
      )}

      {/* Layer 4 (z:18): Transparent PonPon x GenieStudio Editorial Content */}
      <main className="story-stage">
        <PortfolioChapters
          sceneRefs={sceneRefs}
          activeIndex={activeIndex}
          activeCareerEra={activeCareerEra}
          isFlowMode={isFlowMode}
          prefersReducedMotion={prefersReducedMotion}
          onFlyTo={flyToSection}
          onSelectEra={selectCareerEra}
          onOpenLightbox={openLightbox}
        />
      </main>

      {/* Clickable transparent hit-targets over Manila, Bangkok, and Seoul pins on the 2.5D Globe */}
      {!isFlowMode &&
        flightStore.globePins.map((pin, idx) => (
          <button
            key={pin.id}
            ref={(el) => { pinBtnRefs.current[idx] = el; }}
            type="button"
            className="globe-pin-hit"
            style={{ display: 'none' }}
            onClick={() => selectCareerEra(pin.eraIndex)}
            aria-label={`Rotate globe to ${pin.city}`}
            data-city={pin.city}
          />
        ))}

      {/* Layer 5 (z:26): Foreground Pixel-Exact Unified 2D Cloud-Curtain Wipe */}
      {!isFlowMode && <WipeCurtainCanvas />}

      {/* Layer 6 (z:40): Centered Stacked 'abigail / abad' Wordmark + Unlabeled Right-Edge Dots */}
      <TopChrome onJumpTop={() => flyToSection(0)} progressBarRef={progressBarRef} />
      <RightRailDots activeIndex={activeIndex} onFlyTo={flyToSection} />

      {/* Accessible Editorial Lightbox for inspecting Strategic Reports & Campaign Visuals */}
      <EditorialLightbox
        items={lightboxState.items}
        index={lightboxState.index}
        onClose={closeLightbox}
        onChangeIndex={(nextIdx) => setLightboxState((s) => ({ ...s, index: nextIdx }))}
      />

      {!isFlowMode && <div className="scroll-runway" aria-hidden="true" />}
    </>
  );
}
