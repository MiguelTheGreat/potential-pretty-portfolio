import { useState, useMemo } from 'react';
import { ABIGAIL } from '../data/abigail';
import { triggerCelebrationFlyby } from '../choreography/flightStore';
import { spawnCharmShower } from '../components/SkyCharmsOverlay';

interface ChaptersProps {
  sceneRefs: React.MutableRefObject<(HTMLElement | null)[]>;
  onFlyTo: (idx: number) => void;
  onToggleInspect: () => void;
}

export function PortfolioChapters({ sceneRefs, onFlyTo, onToggleInspect }: ChaptersProps) {
  const [selectedWin, setSelectedWin] = useState(0);
  const [selectedReport, setSelectedReport] = useState(0);
  const [budgetM, setBudgetM] = useState(100); // PHP Millions (Slide 9 simulator!)
  const [cpm, setCpm] = useState(110);        // PHP CPM (aligned to step=5)
  const [showQr, setShowQr] = useState(false);
  const [toast, setToast] = useState('');

  // Live Reach & Plateau Simulator modeled after Abigail's Slide 9 Media Reach Calculator
  const sim = useMemo(() => {
    const impressions = Math.round((budgetM * 1_000_000) / Math.max(20, cpm) * 100);
    const freq = Number((2.2 + (budgetM / 100) * 3.36).toFixed(2));
    const reachEst = Math.round(impressions / freq);
    // Logarithmic diminishing-returns plateau curve (max ~86% of target universe)
    const reachPct = Math.min(86, Math.round(88 * (1 - Math.exp(-budgetM / 82))));
    const plateauZone = reachPct >= 72 ? 'Approaching Plateau' : reachPct >= 52 ? 'Optimal Efficiency' : 'High Growth Headroom';
    return { impressions, freq, reachEst, reachPct, plateauZone };
  }, [budgetM, cpm]);

  // Curved radial coordinates for the 5 flagship win stamps in Chapter 4
  const arcCoords = [
    { tx: -275, ty: 40, rot: -13 },
    { tx: -142, ty: -6, rot: -6 },
    { tx: 0, ty: -22, rot: 0 },
    { tx: 142, ty: -6, rot: 6 },
    { tx: 275, ty: 40, rot: 13 }
  ];

  const activeWin = ABIGAIL.flagshipWins[selectedWin];
  const activeReport = ABIGAIL.reports[selectedReport];

  return (
    <>
      {/* =====================================================================
          CHAPTER 0 — MANILA DEPARTURE (Hero Front-3/4 Nose View)
          Unboxed open-sky display typography + real portrait inline medallion
      ====================================================================== */}
      <section
        ref={(el) => { sceneRefs.current[0] = el; }}
        className="chapter-scene scene-pad-center"
        aria-label="Manila Departure"
      >
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <p className="font-display-italic" style={{ fontSize: 'clamp(14px, 1.5vw, 17px)', color: '#a02f29', marginBottom: 16 }}>
            Integrated Media &amp; Brand Strategy Leader · 11+ Years · Philippines · Thailand · South Korea
          </p>

          <h1
            className="font-display"
            style={{
              fontSize: 'clamp(36px, 5.6vw, 76px)',
              lineHeight: 1.03,
              fontWeight: 400,
              margin: '0 0 22px',
              color: 'var(--ink)'
            }}
          >
            Abigail
            <span className="inline-token interactive-el" title="Maria Abigail Abad">
              <img src="./images/abby-portrait.jpeg" alt="Maria Abigail Abad portrait" />
            </span>
            Abad builds media strategies that{' '}
            <span className="font-display-italic" style={{ color: 'var(--crimson)' }}>
              drive results.
            </span>
          </h1>

          <p
            style={{
              fontSize: 'clamp(16px, 1.6vw, 20px)',
              lineHeight: 1.55,
              color: 'var(--ink-soft)',
              maxWidth: 620,
              margin: '0 auto 24px'
            }}
          >
            {ABIGAIL.currentRole} — steering integrated media across 3 business units &amp; 8+ brands, with APAC experience across P&amp;G, Samsung, AB InBev, ZEISS, and Nestlé.
          </p>

          <div className="interactive-el" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
            <button type="button" className="sky-pill dark-ink" onClick={() => onFlyTo(1)}>
              begin the flight →
            </button>
            <button type="button" className="sky-pill dark-ink" onClick={onToggleInspect}>
              orbit the 3d plane
            </button>
          </div>
        </div>

        <div
          style={{
            position: 'absolute',
            bottom: 24,
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 4,
            fontSize: 13,
            color: 'var(--ink-soft)'
          }}
        >
          <span className="font-display-italic">Scroll to sweep across APAC</span>
          <span className="bob-down">↓</span>
        </div>
      </section>

      {/* =====================================================================
          CHAPTER 1 — ABOVE THE ARCHIPELAGO (Top-Down Bird's-Eye Wing View)
          Asymmetric left unboxed narrative + 4 strategic pillars ledger
      ====================================================================== */}
      <section
        ref={(el) => { sceneRefs.current[1] = el; }}
        className="chapter-scene scene-pad-left"
        aria-label="About Abigail Abad"
      >
        <div style={{ maxWidth: 660 }}>
          <p className="font-display-italic" style={{ fontSize: 15, color: '#a02f29', marginBottom: 10 }}>
            Stop II · Hi, I’m Abby · Top-Down Wing Overview
          </p>

          <h2
            className="font-display"
            style={{
              fontSize: 'clamp(30px, 4.3vw, 54px)',
              lineHeight: 1.08,
              fontWeight: 400,
              margin: '0 0 18px',
              color: 'var(--ink)'
            }}
          >
            agency craft meets{' '}
            <span className="font-display-italic" style={{ color: 'var(--crimson)' }}>
              client-side ownership.
            </span>
          </h2>

          <p style={{ fontSize: 'clamp(15px, 1.3vw, 17px)', lineHeight: 1.6, color: 'var(--ink-soft)', margin: '0 0 26px' }}>
            {ABIGAIL.summary}
          </p>

          {/* Clean unboxed 2x2 editorial ledger — zero boxed cards! */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
              gap: '18px 28px',
              paddingTop: 18,
              borderTop: '1px solid var(--ink-faint)'
            }}
          >
            {ABIGAIL.pillars.map((p) => (
              <div key={p.title}>
                <div className="font-display-italic" style={{ fontSize: 15, color: 'var(--crimson-deep)', marginBottom: 4 }}>
                  {p.title}
                </div>
                <p style={{ fontSize: 13.5, lineHeight: 1.5, color: 'var(--ink-soft)', margin: 0 }}>{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          CHAPTER 2 — THE APAC FLIGHT PATH (Rear Tail Chase-Cam View)
          7 Roles · 4 Companies · 3 Countries (Manila -> Bangkok -> Seoul -> Manila)
      ====================================================================== */}
      <section
        ref={(el) => { sceneRefs.current[2] = el; }}
        className="chapter-scene scene-pad-left"
        aria-label="APAC Career Flight Path"
      >
        <div style={{ maxWidth: 740 }}>
          <p className="font-display-italic" style={{ fontSize: 15, color: '#9c2d34', marginBottom: 8 }}>
            Stop III · 7 Roles · 4 Companies · 3 Countries · Rear Chase-Cam
          </p>

          <h2
            className="font-display"
            style={{
              fontSize: 'clamp(28px, 4vw, 50px)',
              lineHeight: 1.06,
              fontWeight: 400,
              margin: '0 0 10px',
              color: 'var(--ink)'
            }}
          >
            each move added a new market,{' '}
            <span className="font-display-italic" style={{ color: 'var(--crimson)' }}>
              a new muscle.
            </span>
          </h2>

          {/* Staggered unboxed route ledger */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: '12px 24px',
              marginTop: 18,
              paddingTop: 16,
              borderTop: '1px solid var(--ink-faint)'
            }}
          >
            {ABIGAIL.careerRoles.map((r) => (
              <div key={`${r.period}-${r.role}`}>
                <div className="font-display-italic" style={{ fontSize: 12.5, color: '#9c2d34' }}>
                  {r.period} · {r.city}
                </div>
                <div className="font-display" style={{ fontSize: 16, color: 'var(--ink)' }}>
                  {r.role}
                </div>
                <div style={{ fontSize: 13, color: 'var(--ink-soft)' }}>
                  <strong>{r.company}</strong> — {r.note}
                </div>
              </div>
            ))}
          </div>

          <p className="font-display-italic" style={{ fontSize: 13, color: 'var(--ink-soft)', marginTop: 14 }}>
            {ABIGAIL.education[0]} · {ABIGAIL.education[1]}
          </p>
        </div>
      </section>

      {/* =====================================================================
          CHAPTER 3 — BANGKOK SPOTLIGHT (Belly-Up Low-Angle Flyover)
          Pantene "See Beauty Not Gender" + 8 Recognitions + Floating Campaign Visuals
      ====================================================================== */}
      <section
        ref={(el) => { sceneRefs.current[3] = el; }}
        className="chapter-scene scene-pad-split"
        aria-label="Bangkok Pantene Spotlight"
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            gap: 32,
            alignItems: 'center',
            maxWidth: 1120,
            margin: '0 auto',
            width: '100%'
          }}
        >
          <div>
            <p className="font-display-italic" style={{ fontSize: 15, color: '#9c3224', marginBottom: 8 }}>
              Stop IV · Bangkok, Thailand · Belly-Up Flyover
            </p>
            <h2
              className="font-display"
              style={{ fontSize: 'clamp(30px, 4vw, 50px)', lineHeight: 1.06, fontWeight: 400, margin: '0 0 12px' }}
            >
              Pantene’s{' '}
              <span className="font-display-italic" style={{ color: 'var(--crimson-deep)' }}>
                “See Beauty Not Gender”
              </span>
            </h2>
            <p style={{ fontSize: 15, lineHeight: 1.55, color: 'var(--ink-soft)', margin: '0 0 18px' }}>
              {ABIGAIL.pantene.role} {ABIGAIL.pantene.globalNote}
            </p>

            {/* Unboxed metric strip */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px 26px', marginBottom: 18 }}>
              {ABIGAIL.pantene.metrics.map((m) => (
                <div key={m.label}>
                  <div className="font-display" style={{ fontSize: 28, color: 'var(--crimson-deep)', lineHeight: 1 }}>
                    {m.value}
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--ink-soft)' }}>{m.label}</div>
                </div>
              ))}
            </div>

            {/* 8 Honors flowing unboxed as delicate ink tags */}
            <div style={{ fontSize: 12.5, color: 'var(--ink-soft)', lineHeight: 1.7 }}>
              <span className="font-display-italic" style={{ color: 'var(--ink)', marginRight: 6 }}>
                8 APAC Honors:
              </span>
              {ABIGAIL.awards.join(' · ')}
            </div>
          </div>

          {/* Tilted floating campaign proof photos — no boxy containers! */}
          <div className="interactive-el" style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center' }}>
            <div className="floating-photo" style={{ transform: 'rotate(-2.5deg)', maxWidth: 370, width: '100%' }}>
              <img src="./images/pantene-1.jpeg" alt="Pantene Thailand #1 Twitter Trend & Live Event Boosting" style={{ width: '100%', display: 'block' }} />
            </div>
            <div className="floating-photo" style={{ transform: 'rotate(2.2deg) translateX(18px)', maxWidth: 340, width: '92%' }}>
              <img src="./images/pantene-2.jpeg" alt="Pantene Thailand National Channels & YouTube Masthead" style={{ width: '100%', display: 'block' }} />
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          CHAPTER 4 — FLAGSHIP WINS & MAGGI PASKO (360° Orbital Plane Tour!)
          GenieStudio-Inspired Curved Radial Stamp Arc floating under the orbiting 3D plane
      ====================================================================== */}
      <section
        ref={(el) => { sceneRefs.current[4] = el; }}
        className="chapter-scene scene-pad-center"
        aria-label="Flagship Wins Radial Arc"
      >
        <div style={{ maxWidth: 940, width: '100%', margin: '0 auto', paddingTop: 48 }}>
          <p className="font-display-italic" style={{ fontSize: 14.5, color: '#9c2d2a', marginBottom: 4 }}>
            Stop V · Manila &amp; Seoul · 360° Orbital Plane Tour Overhead
          </p>
          <h2
            className="font-display"
            style={{ fontSize: 'clamp(28px, 4.2vw, 48px)', lineHeight: 1.06, fontWeight: 400, margin: '0 0 6px' }}
          >
            flagship wins <span className="font-display-italic" style={{ color: 'var(--crimson)' }}>that mattered</span>
          </h2>

          {/* Curved Radial Stamp Arc */}
          <div className="arc-stage interactive-el" role="tablist" aria-label="Flagship wins">
            {ABIGAIL.flagshipWins.map((win, idx) => {
              const c = arcCoords[idx];
              return (
                <button
                  key={win.id}
                  type="button"
                  className={`arc-stamp ${selectedWin === idx ? 'is-selected' : ''}`}
                  style={
                    {
                      '--tx': `${c.tx}px`,
                      '--ty': `${c.ty}px`,
                      '--rot': `${c.rot}deg`,
                      background: win.gradient
                    } as React.CSSProperties
                  }
                  onMouseEnter={() => setSelectedWin(idx)}
                  onClick={() => setSelectedWin(idx)}
                >
                  <span className="arc-stamp-inner">
                    <span className="font-display-italic" style={{ fontSize: 11, color: '#9c2d2a' }}>
                      0{idx + 1}
                    </span>
                    <span className="font-display" style={{ fontSize: 13.5, fontWeight: 600, lineHeight: 1.15 }}>
                      {win.short}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Unboxed dynamic case note + floating thumbnail directly beneath the arc */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 22,
              maxWidth: 780,
              margin: '6px auto 0',
              textAlign: 'left'
            }}
          >
            <div className="floating-photo interactive-el" style={{ width: 210, transform: 'rotate(-2deg)', flexShrink: 0 }}>
              <img src={activeWin.image} alt={activeWin.title} style={{ width: '100%', display: 'block' }} />
            </div>
            <div style={{ flex: '1 1 320px' }}>
              <div className="font-display" style={{ fontSize: 'clamp(20px, 2.3vw, 26px)', color: 'var(--ink)' }}>
                {activeWin.title}
              </div>
              <div className="font-display-italic" style={{ fontSize: 14, color: 'var(--crimson-deep)', marginBottom: 6 }}>
                {activeWin.org} · {activeWin.stat}
              </div>
              <p style={{ fontSize: 14.5, lineHeight: 1.55, color: 'var(--ink-soft)', margin: 0 }}>{activeWin.desc}</p>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          CHAPTER 5 — THOUGHT LEADERSHIP & SPEAKING (Wingtip & Cockpit Close-Up!)
          Dark twilight sky with automatic cream chrome inversion + tilted stage photos
      ====================================================================== */}
      <section
        ref={(el) => { sceneRefs.current[5] = el; }}
        className="chapter-scene scene-pad-split"
        aria-label="Thought Leadership and Speaking"
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            gap: 34,
            alignItems: 'center',
            maxWidth: 1120,
            margin: '0 auto',
            width: '100%',
            color: 'var(--cream)'
          }}
        >
          <div>
            <p className="font-display-italic" style={{ fontSize: 15, color: 'var(--aurora)', marginBottom: 8 }}>
              Stop VI · Industry Voice · Wingtip Twilight Close-Up
            </p>
            <h2
              className="font-display"
              style={{ fontSize: 'clamp(32px, 4.4vw, 54px)', lineHeight: 1.04, fontWeight: 400, margin: '0 0 18px' }}
            >
              from boardroom<br />
              <span className="font-display-italic" style={{ color: 'var(--aurora)' }}>
                to brand stage.
              </span>
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {ABIGAIL.speaking.map((sp) => (
                <div key={sp.title} style={{ paddingLeft: 16, borderLeft: '1.5px solid rgba(142,240,204,0.45)' }}>
                  <div className="font-display" style={{ fontSize: 18, color: 'var(--cream)' }}>
                    {sp.title}
                  </div>
                  <div className="font-display-italic" style={{ fontSize: 13, color: 'var(--aurora)', marginBottom: 3 }}>
                    {sp.venue}
                  </div>
                  <p style={{ fontSize: 13.5, lineHeight: 1.5, color: 'var(--cream-soft)', margin: 0 }}>{sp.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="interactive-el" style={{ display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'center' }}>
            <div className="floating-photo" style={{ width: 'min(240px, 44vw)', transform: 'rotate(-3deg)' }}>
              <img src="./images/youtube-spotlight.jpeg" alt="Abigail speaking at Google YouTube Brand Spotlight" style={{ width: '100%', display: 'block' }} />
            </div>
            <div className="floating-photo" style={{ width: 'min(240px, 44vw)', transform: 'rotate(3deg) translateY(18px)' }}>
              <img src="./images/nestle-meta-summit.jpeg" alt="Nestlé x Meta Summit 2026" style={{ width: '100%', display: 'block' }} />
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          CHAPTER 6 — INSIDE MY STRATEGIC MIND & LIVE REACH SIMULATOR
          High-Altitude Overhead Aurora Banking + Interactive Slide 9 Calculator
      ====================================================================== */}
      <section
        ref={(el) => { sceneRefs.current[6] = el; }}
        className="chapter-scene scene-pad-split"
        aria-label="Tools and Strategic Mind"
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: 36,
            alignItems: 'center',
            maxWidth: 1120,
            margin: '0 auto',
            width: '100%',
            color: 'var(--cream)'
          }}
        >
          {/* Left: Live Media Reach Calculator & Simulator (Unboxed!) */}
          <div className="interactive-el">
            <p className="font-display-italic" style={{ fontSize: 15, color: 'var(--aurora)', marginBottom: 6 }}>
              Stop VII · Tools &amp; Strategic Mind · Aurora Altitude
            </p>
            <h2
              className="font-display"
              style={{ fontSize: 'clamp(28px, 3.8vw, 46px)', lineHeight: 1.06, fontWeight: 400, margin: '0 0 12px' }}
            >
              media reach{' '}
              <span className="font-display-italic" style={{ color: 'var(--aurora)' }}>
                simulator
              </span>
            </h2>
            <p style={{ fontSize: 14.5, lineHeight: 1.55, color: 'var(--cream-soft)', margin: '0 0 18px' }}>
              A digital reach &amp; frequency planning tool Abby built and rolled out at her former agency — still used today. Drag the sliders to feel the plateau curve:
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 20 }}>
              <label style={{ display: 'block', fontSize: 13.5, color: 'var(--cream-soft)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span>Monthly Media Budget</span>
                  <strong className="font-display" style={{ color: 'var(--cream)' }}>₱{budgetM}.0M</strong>
                </div>
                <input
                  type="range"
                  min={20}
                  max={220}
                  step={5}
                  value={budgetM}
                  onChange={(e) => setBudgetM(Number(e.target.value))}
                  className="sky-slider"
                />
              </label>

              <label style={{ display: 'block', fontSize: 13.5, color: 'var(--cream-soft)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span>Blended CPM Benchmark</span>
                  <strong className="font-display" style={{ color: 'var(--cream)' }}>₱{cpm}</strong>
                </div>
                <input
                  type="range"
                  min={55}
                  max={220}
                  step={5}
                  value={cpm}
                  onChange={(e) => setCpm(Number(e.target.value))}
                  className="sky-slider"
                />
              </label>
            </div>

            {/* Live unboxed readouts */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px 28px', paddingTop: 14, borderTop: '1px solid var(--cream-faint)' }}>
              <div>
                <div className="font-display" style={{ fontSize: 28, color: 'var(--aurora)', lineHeight: 1 }}>
                  {sim.reachPct}%
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--cream-soft)' }}>On-Target Reach · {sim.plateauZone}</div>
              </div>
              <div>
                <div className="font-display" style={{ fontSize: 28, color: 'var(--cream)', lineHeight: 1 }}>
                  {sim.freq}×
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--cream-soft)' }}>Est. Frequency</div>
              </div>
              <div>
                <div className="font-display" style={{ fontSize: 28, color: '#f8ca82', lineHeight: 1 }}>
                  {(sim.reachEst / 1_000_000).toFixed(1)}M
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--cream-soft)' }}>Est. Unique Reach</div>
              </div>
            </div>
          </div>

          {/* Right: Inside My Strategic Mind Reports */}
          <div className="interactive-el">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
              {ABIGAIL.reports.map((rep, idx) => (
                <button
                  key={rep.title}
                  type="button"
                  className={`sky-pill ${selectedReport === idx ? 'primary-pill' : ''}`}
                  style={{ padding: '6px 14px', fontSize: 13 }}
                  onClick={() => setSelectedReport(idx)}
                >
                  {rep.title}
                </button>
              ))}
            </div>
            <div className="floating-photo" style={{ transform: 'rotate(1.6deg)', maxWidth: 440, width: '100%' }}>
              <img src={activeReport.image} alt={activeReport.title} style={{ width: '100%', display: 'block' }} />
            </div>
            <p className="font-display-italic" style={{ fontSize: 13.5, color: 'var(--cream-soft)', marginTop: 10 }}>
              {activeReport.caption}
            </p>
          </div>
        </div>
      </section>

      {/* =====================================================================
          CHAPTER 7 — NEXT HORIZON (Sunset Runway Approach & Interactive 3D Tour)
          PonPon-Style Hover-Tilting Pills + Real Contact Links & LinkedIn QR
      ====================================================================== */}
      <section
        ref={(el) => { sceneRefs.current[7] = el; }}
        className="chapter-scene scene-pad-center"
        aria-label="Next Horizon Connect"
      >
        <div style={{ maxWidth: 820, margin: '0 auto', color: 'var(--cream)' }}>
          <p className="font-display-italic" style={{ fontSize: 16, color: '#ffe1b6', marginBottom: 10 }}>
            Final Stop · {ABIGAIL.nextHorizon.openTo} · {ABIGAIL.nextHorizon.location}
          </p>

          <h2
            className="font-display"
            style={{
              fontSize: 'clamp(38px, 5.8vw, 72px)',
              lineHeight: 1.02,
              fontWeight: 400,
              margin: '0 0 18px',
              color: 'var(--cream)'
            }}
          >
            let’s build something<br />
            <span className="font-display-italic" style={{ color: '#ffdba4' }}>
              bold together.
            </span>
          </h2>

          <p style={{ fontSize: 'clamp(15px, 1.45vw, 18px)', lineHeight: 1.58, color: 'var(--cream-soft)', maxWidth: 620, margin: '0 auto 26px' }}>
            {ABIGAIL.nextHorizon.statement}
          </p>

          <div className="interactive-el" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12, marginBottom: 16 }}>
            <a className="sky-pill primary-pill" href={`mailto:${ABIGAIL.nextHorizon.email}`}>
              ✉ {ABIGAIL.nextHorizon.email}
            </a>
            <a className="sky-pill" href={ABIGAIL.nextHorizon.linkedin} target="_blank" rel="noreferrer">
              linkedin
            </a>
            <a className="sky-pill" href={ABIGAIL.nextHorizon.phoneHref}>
              {ABIGAIL.nextHorizon.phone}
            </a>
            <button type="button" className="sky-pill" onClick={() => setShowQr((s) => !s)}>
              {showQr ? 'hide qr' : 'scan qr'}
            </button>
          </div>

          <div className="interactive-el" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10 }}>
            <button
              type="button"
              className="sky-pill"
              style={{ fontSize: 13.5, padding: '7px 16px' }}
              onClick={() => {
                triggerCelebrationFlyby();
                setToast('Cleared for sunset low pass!');
                window.setTimeout(() => setToast(''), 3200);
              }}
            >
              ✈ buzz the runway
            </button>
            <button
              type="button"
              className="sky-pill"
              style={{ fontSize: 13.5, padding: '7px 16px' }}
              onClick={onToggleInspect}
            >
              360° tour the plane
            </button>
            <button
              type="button"
              className="sky-pill"
              style={{ fontSize: 13.5, padding: '7px 16px' }}
              onClick={spawnCharmShower}
            >
              ✦ drop paper charms
            </button>
            <button
              type="button"
              className="sky-pill"
              style={{ fontSize: 13.5, padding: '7px 16px' }}
              onClick={() => onFlyTo(0)}
            >
              fly back to manila ↺
            </button>
          </div>

          {showQr && (
            <div className="interactive-el" style={{ marginTop: 16, display: 'inline-block', padding: 10, borderRadius: 16, background: '#fff' }}>
              <img src="./images/linkedin-qr.jpeg" alt="Abigail Abad LinkedIn QR code" style={{ width: 112, height: 112, display: 'block' }} />
            </div>
          )}

          {toast && (
            <p className="font-display-italic" style={{ fontSize: 14, color: '#ffe1b6', marginTop: 12 }}>
              {toast}
            </p>
          )}
        </div>
      </section>
    </>
  );
}
