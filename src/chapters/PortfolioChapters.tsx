import { ABIGAIL, SECTIONS } from '../data/abigail';

interface ChaptersProps {
  sceneRefs: React.MutableRefObject<(HTMLElement | null)[]>;
  onFlyTo: (idx: number) => void;
}

export function PortfolioChapters({ sceneRefs, onFlyTo }: ChaptersProps) {
  return (
    <>
      {/* =====================================================================
          SECTION 1 (Slide 1) — COVER (#FFF6F0 Blush Cream)
          Pure typographic cover — portrait moved cleanly to Section 2!
      ====================================================================== */}
      <section
        ref={(el) => { sceneRefs.current[0] = el; }}
        className="chapter-scene"
        style={{ background: SECTIONS[0].bg, color: 'var(--ink)' }}
        aria-label="Cover"
      >
        <div className="scene-inner-narrow" style={{ textAlign: 'center' }}>
          <p
            style={{
              fontSize: 'clamp(12px, 1.15vw, 13.5px)',
              letterSpacing: '0.14em',
              fontWeight: 700,
              color: 'var(--crimson)',
              margin: '0 0 18px'
            }}
          >
            {ABIGAIL.cover.eyebrow}
          </p>

          <h1
            className="font-display"
            style={{
              fontSize: 'clamp(48px, 7.6vw, 96px)',
              lineHeight: 0.98,
              fontWeight: 400,
              margin: '0 0 12px',
              color: 'var(--ink)'
            }}
          >
            {ABIGAIL.cover.name}
          </h1>

          <p
            className="font-display-italic"
            style={{
              fontSize: 'clamp(22px, 2.6vw, 32px)',
              color: 'var(--crimson)',
              margin: '0 0 26px'
            }}
          >
            {ABIGAIL.cover.subtitle}
          </p>

          <p style={{ fontSize: 'clamp(16px, 1.5vw, 19px)', fontWeight: 500, color: 'var(--ink)', margin: '0 0 6px' }}>
            {ABIGAIL.cover.role}
          </p>
          <p style={{ fontSize: 'clamp(14px, 1.25vw, 16px)', color: 'var(--ink-soft)', margin: 0 }}>
            {ABIGAIL.cover.markets}
          </p>
        </div>

        {/* Icon-only downward chevron button (zero text inside button!) */}
        <div style={{ position: 'absolute', bottom: 26, left: '50%', transform: 'translateX(-50%)' }}>
          <button
            type="button"
            className="icon-btn on-light bob-down"
            onClick={() => onFlyTo(1)}
            aria-label="Scroll to next section"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 5v14M5 12l7 7 7-7" />
            </svg>
          </button>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2 (Slide 2) — HI, I'M ABBY (#E8F3FC Pale Sky)
          Clean editorial split with Abigail's portrait gracefully framed on the left
      ====================================================================== */}
      <section
        ref={(el) => { sceneRefs.current[1] = el; }}
        className="chapter-scene"
        style={{ background: SECTIONS[1].bg, color: 'var(--ink)' }}
        aria-label="About Abigail Abad"
      >
        <div className="scene-inner">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
              gap: '28px 48px',
              alignItems: 'center'
            }}
          >
            {/* Left: Gracefully framed portrait + quote */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 360 }}>
              <div className="editorial-photo" style={{ aspectRatio: '4 / 4.2', maxWidth: 310 }}>
                <img src="./images/abby-portrait.jpeg" alt="Maria Abigail Abad" />
              </div>
              <p className="font-display-italic" style={{ fontSize: 17, lineHeight: 1.45, color: 'var(--ink)', margin: 0 }}>
                {ABIGAIL.about.quote}
              </p>
            </div>

            {/* Right: Bio + 4 Core Strengths */}
            <div>
              <p style={{ fontSize: 13, letterSpacing: '0.12em', fontWeight: 700, color: 'var(--crimson)', margin: '0 0 8px' }}>
                {ABIGAIL.about.fullName.toUpperCase()} · {ABIGAIL.about.role.toUpperCase()}
              </p>
              <h2 className="font-display" style={{ fontSize: 'clamp(32px, 4.2vw, 52px)', lineHeight: 1.05, fontWeight: 400, margin: '0 0 14px' }}>
                {ABIGAIL.about.greeting}
              </h2>
              <p style={{ fontSize: 15.5, lineHeight: 1.6, color: 'var(--ink-soft)', margin: '0 0 22px' }}>
                {ABIGAIL.about.bio}
              </p>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                  gap: '14px 24px',
                  paddingTop: 16,
                  borderTop: '1px solid var(--ink-rule)'
                }}
              >
                {ABIGAIL.about.pillars.map((p) => (
                  <div key={p.title}>
                    <div className="font-display" style={{ fontSize: 15.5, fontWeight: 600, color: 'var(--ink)', marginBottom: 3 }}>
                      {p.title}
                    </div>
                    <p style={{ fontSize: 13.5, lineHeight: 1.48, color: 'var(--ink-soft)', margin: 0 }}>{p.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 3 (Slide 3) — CAREER PATH (#FFF6F0 Blush Cream)
      ====================================================================== */}
      <section
        ref={(el) => { sceneRefs.current[2] = el; }}
        className="chapter-scene"
        style={{ background: SECTIONS[2].bg, color: 'var(--ink)' }}
        aria-label="Career Path"
      >
        <div className="scene-inner">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 18, marginBottom: 14 }}>
            <div>
              <p style={{ fontSize: 13, letterSpacing: '0.14em', fontWeight: 700, color: 'var(--crimson)', margin: '0 0 6px' }}>
                {ABIGAIL.career.eyebrow}
              </p>
              <h2 className="font-display" style={{ fontSize: 'clamp(30px, 4.2vw, 50px)', lineHeight: 1.05, fontWeight: 400, margin: 0 }}>
                {ABIGAIL.career.title}
              </h2>
            </div>

            <div style={{ display: 'flex', gap: 28 }}>
              {ABIGAIL.career.stats.map((s) => (
                <div key={s.label}>
                  <div className="font-display" style={{ fontSize: 30, color: 'var(--crimson)', lineHeight: 1 }}>
                    {s.value}
                  </div>
                  <div style={{ fontSize: 12.5, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--ink-soft)' }}>
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p style={{ fontSize: 14.5, lineHeight: 1.5, color: 'var(--ink-soft)', maxWidth: 780, margin: '0 0 18px' }}>
            {ABIGAIL.career.subtitle}
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
              gap: '14px 26px',
              padding: '18px 0',
              borderTop: '1px solid var(--ink-rule)',
              borderBottom: '1px solid var(--ink-rule)'
            }}
          >
            {ABIGAIL.career.roles.map((r) => (
              <div key={`${r.period}-${r.role}`}>
                <div className="font-display-italic" style={{ fontSize: 13, color: 'var(--crimson)' }}>
                  {r.period}
                </div>
                <div className="font-display" style={{ fontSize: 16.5, fontWeight: 500, color: 'var(--ink)' }}>
                  {r.role}
                </div>
                <div style={{ fontSize: 14, color: 'var(--ink-soft)' }}>{r.company}</div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 14, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 }}>
            <div style={{ fontSize: 13.5, color: 'var(--ink-soft)', lineHeight: 1.5 }}>
              {ABIGAIL.career.education[0]}<br />
              {ABIGAIL.career.education[1]}
            </div>
            <p className="font-display-italic" style={{ fontSize: 14.5, color: 'var(--ink)', margin: 0, maxWidth: 420 }}>
              {ABIGAIL.career.quote}
            </p>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 4 (Slide 4) — AWARDS & RECOGNITIONS (#F6D9E1 Dusty Rose)
      ====================================================================== */}
      <section
        ref={(el) => { sceneRefs.current[3] = el; }}
        className="chapter-scene"
        style={{ background: SECTIONS[3].bg, color: 'var(--ink)' }}
        aria-label="Awards and Recognitions"
      >
        <div className="scene-inner">
          <h2 className="font-display" style={{ fontSize: 'clamp(34px, 4.8vw, 58px)', lineHeight: 1.04, fontWeight: 400, margin: '0 0 8px' }}>
            {ABIGAIL.awards.title}
          </h2>
          <p className="font-display-italic" style={{ fontSize: 17, color: 'var(--crimson)', margin: '0 0 28px' }}>
            {ABIGAIL.awards.subtitle}
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
              gap: '16px 20px',
              paddingTop: 14
            }}
          >
            {ABIGAIL.awards.items.map((a, i) => (
              <div
                key={a.title}
                className="stamp-tile"
                style={{ transform: `rotate(${i % 2 === 0 ? -0.9 : 0.9}deg)` }}
              >
                <div className="font-display-italic" style={{ fontSize: 13, color: 'var(--crimson)', marginBottom: 4 }}>
                  0{i + 1}
                </div>
                <div className="font-display" style={{ fontSize: 19, lineHeight: 1.2, color: 'var(--ink)', marginBottom: 4 }}>
                  {a.title}
                </div>
                <div style={{ fontSize: 13.5, color: 'var(--ink-soft)' }}>{a.detail}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 5 (Slide 5) — PANTENE SPOTLIGHT (#FDF3DE Warm Buttercream)
      ====================================================================== */}
      <section
        ref={(el) => { sceneRefs.current[4] = el; }}
        className="chapter-scene"
        style={{ background: SECTIONS[4].bg, color: 'var(--ink)' }}
        aria-label="Pantene Spotlight"
      >
        <div className="scene-inner">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '26px 40px',
              alignItems: 'center'
            }}
          >
            <div>
              <p style={{ fontSize: 13, letterSpacing: '0.14em', fontWeight: 700, color: 'var(--crimson)', margin: '0 0 6px' }}>
                {ABIGAIL.pantene.eyebrow.toUpperCase()} · {ABIGAIL.pantene.markets.toUpperCase()}
              </p>
              <h2 className="font-display" style={{ fontSize: 'clamp(28px, 3.8vw, 46px)', lineHeight: 1.06, fontWeight: 400, margin: '0 0 10px' }}>
                {ABIGAIL.pantene.title}
              </h2>
              <p className="font-display-italic" style={{ fontSize: 15, color: 'var(--ink-soft)', margin: '0 0 12px' }}>
                {ABIGAIL.pantene.subtitle}
              </p>
              <p style={{ fontSize: 14.5, lineHeight: 1.55, color: 'var(--ink-soft)', margin: '0 0 10px' }}>
                <strong style={{ color: 'var(--ink)' }}>My Role:</strong> {ABIGAIL.pantene.role}
              </p>
              <p style={{ fontSize: 14.5, lineHeight: 1.55, color: 'var(--ink-soft)', margin: '0 0 18px' }}>
                <strong style={{ color: 'var(--ink)' }}>Brand Challenge:</strong> {ABIGAIL.pantene.challenge}
              </p>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                  gap: '12px 20px',
                  padding: '14px 0',
                  borderTop: '1px solid var(--ink-rule)',
                  borderBottom: '1px solid var(--ink-rule)'
                }}
              >
                {ABIGAIL.pantene.metrics.map((m) => (
                  <div key={m.label}>
                    <div className="font-display" style={{ fontSize: 26, color: 'var(--crimson)', lineHeight: 1.05 }}>
                      {m.value}
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--ink-soft)' }}>{m.label}</div>
                  </div>
                ))}
              </div>

              <p style={{ fontSize: 13.5, lineHeight: 1.5, color: 'var(--ink-soft)', marginTop: 12 }}>
                {ABIGAIL.pantene.highlights.join(' · ')}
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="editorial-photo" style={{ transform: 'rotate(-1.8deg)' }}>
                <img src="./images/pantene-1.jpeg" alt="Pantene Thailand #1 Twitter Trend" />
              </div>
              <div className="editorial-photo" style={{ transform: 'rotate(1.6deg)' }}>
                <img src="./images/pantene-2.jpeg" alt="Pantene Thailand National Channels and Masthead" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 6 (Slide 6) — MAGGI PASKO CASE STUDY (#FFF6F0 Blush Cream)
      ====================================================================== */}
      <section
        ref={(el) => { sceneRefs.current[5] = el; }}
        className="chapter-scene"
        style={{ background: SECTIONS[5].bg, color: 'var(--ink)' }}
        aria-label="Maggi Pasko Case Study"
      >
        <div className="scene-inner">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '26px 40px',
              alignItems: 'center'
            }}
          >
            <div>
              <p style={{ fontSize: 13, letterSpacing: '0.14em', fontWeight: 700, color: 'var(--crimson)', margin: '0 0 6px' }}>
                {ABIGAIL.maggi.eyebrow}
              </p>
              <h2 className="font-display" style={{ fontSize: 'clamp(28px, 3.8vw, 46px)', lineHeight: 1.06, fontWeight: 400, margin: '0 0 12px' }}>
                {ABIGAIL.maggi.title}
              </h2>
              <p style={{ fontSize: 15, lineHeight: 1.55, color: 'var(--ink-soft)', margin: '0 0 12px' }}>
                {ABIGAIL.maggi.subtitle}
              </p>
              <p style={{ fontSize: 14.5, lineHeight: 1.55, color: 'var(--ink-soft)', margin: '0 0 18px' }}>
                <strong style={{ color: 'var(--ink)' }}>The Approach:</strong> {ABIGAIL.maggi.approach}
              </p>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                  gap: '12px 20px',
                  padding: '14px 0',
                  borderTop: '1px solid var(--ink-rule)',
                  borderBottom: '1px solid var(--ink-rule)'
                }}
              >
                {ABIGAIL.maggi.metrics.map((m) => (
                  <div key={m.label}>
                    <div className="font-display" style={{ fontSize: 26, color: 'var(--crimson)', lineHeight: 1.05 }}>
                      {m.value}
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--ink-soft)' }}>{m.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="editorial-photo" style={{ marginBottom: 12 }}>
                <img src="./images/maggi-pasko.jpeg" alt="Get Pasko Ready with Maggi YouTube Brand Spotlight deck" />
              </div>
              <p className="font-display-italic" style={{ fontSize: 13, color: 'var(--ink-soft)', margin: '0 0 10px' }}>
                {ABIGAIL.maggi.caption}
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13.5, color: 'var(--ink-soft)', lineHeight: 1.45 }}>
                {ABIGAIL.maggi.awards.map((aw) => (
                  <div key={aw}>• {aw}</div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 7 (Slide 7) — TOP WINS THAT MATTER (#E8F3FC Pale Sky)
      ====================================================================== */}
      <section
        ref={(el) => { sceneRefs.current[6] = el; }}
        className="chapter-scene"
        style={{ background: SECTIONS[6].bg, color: 'var(--ink)' }}
        aria-label="Top Wins That Matter"
      >
        <div className="scene-inner">
          <p style={{ fontSize: 13, letterSpacing: '0.14em', fontWeight: 700, color: 'var(--crimson)', margin: '0 0 8px' }}>
            {ABIGAIL.wins.eyebrow}
          </p>
          <h2 className="font-display" style={{ fontSize: 'clamp(34px, 4.6vw, 56px)', lineHeight: 1.04, fontWeight: 400, margin: '0 0 10px' }}>
            {ABIGAIL.wins.title}
          </h2>
          <p style={{ fontSize: 16, lineHeight: 1.55, color: 'var(--ink-soft)', maxWidth: 740, margin: '0 0 28px' }}>
            {ABIGAIL.wins.subtitle}
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
              gap: '18px 22px',
              paddingTop: 12
            }}
          >
            {ABIGAIL.wins.items.map((w, i) => (
              <div
                key={w.title}
                className="dispatch-item"
                style={{ transform: `rotate(${i % 2 === 0 ? -1.1 : 1.1}deg)` }}
              >
                <div className="font-display-italic" style={{ fontSize: 13, color: 'var(--crimson)', marginBottom: 4 }}>
                  0{i + 1} · {w.org}
                </div>
                <h3 className="font-display" style={{ fontSize: 21, fontWeight: 500, margin: '0 0 8px', color: 'var(--ink)' }}>
                  {w.title}
                </h3>
                <p style={{ fontSize: 14.5, lineHeight: 1.55, color: 'var(--ink-soft)', margin: 0 }}>{w.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 8 (Slide 8) — THOUGHT LEADERSHIP & SPEAKING (#18181A Deep Charcoal)
      ====================================================================== */}
      <section
        ref={(el) => { sceneRefs.current[7] = el; }}
        className="chapter-scene"
        style={{ background: SECTIONS[7].bg, color: 'var(--cream)' }}
        aria-label="Thought Leadership and Speaking"
      >
        <div className="scene-inner">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '28px 42px',
              alignItems: 'center'
            }}
          >
            <div>
              <p style={{ fontSize: 13, letterSpacing: '0.14em', fontWeight: 700, color: 'var(--crimson-soft)', margin: '0 0 8px' }}>
                {ABIGAIL.speaking.eyebrow}
              </p>
              <h2 className="font-display" style={{ fontSize: 'clamp(32px, 4.4vw, 52px)', lineHeight: 1.05, fontWeight: 400, margin: '0 0 12px', color: 'var(--cream)' }}>
                {ABIGAIL.speaking.title}
              </h2>
              <p className="font-display-italic" style={{ fontSize: 16, lineHeight: 1.5, color: 'var(--cream-soft)', margin: '0 0 22px' }}>
                {ABIGAIL.speaking.quote}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {ABIGAIL.speaking.items.map((sp) => (
                  <div key={sp.title} style={{ paddingLeft: 16, borderLeft: '2px solid var(--crimson-soft)' }}>
                    <div className="font-display" style={{ fontSize: 18, color: 'var(--cream)', marginBottom: 4 }}>
                      {sp.title}
                    </div>
                    <p style={{ fontSize: 14, lineHeight: 1.5, color: 'var(--cream-soft)', margin: 0 }}>{sp.body}</p>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div className="editorial-photo-dark" style={{ transform: 'rotate(-2deg)' }}>
                <img src="./images/youtube-spotlight.jpeg" alt="YouTube Brand Spotlight Speaker" />
              </div>
              <div className="editorial-photo-dark" style={{ transform: 'rotate(2.2deg) translateY(12px)' }}>
                <img src="./images/nestle-meta-summit.jpeg" alt="Nestlé x Meta Summit 2026" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 9 (Slide 10) — INSIDE MY STRATEGIC MIND (#F6D9E1 Dusty Rose)
          All 3 authentic insight reports visible cleanly with ZERO text tabs!
      ====================================================================== */}
      <section
        ref={(el) => { sceneRefs.current[8] = el; }}
        className="chapter-scene"
        style={{ background: SECTIONS[8].bg, color: 'var(--ink)' }}
        aria-label="Inside My Strategic Mind"
      >
        <div className="scene-inner">
          <h2 className="font-display" style={{ fontSize: 'clamp(32px, 4.4vw, 52px)', lineHeight: 1.05, fontWeight: 400, margin: '0 0 8px' }}>
            {ABIGAIL.mind.title}
          </h2>
          <p style={{ fontSize: 16, lineHeight: 1.5, color: 'var(--ink-soft)', maxWidth: 720, margin: '0 0 24px' }}>
            {ABIGAIL.mind.subtitle}
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: 24,
              alignItems: 'start'
            }}
          >
            {ABIGAIL.mind.reports.map((rep, idx) => (
              <figure key={rep.title} style={{ margin: 0 }}>
                <div
                  className="editorial-photo"
                  style={{
                    aspectRatio: '16 / 10',
                    marginBottom: 10,
                    background: '#fff',
                    transform: `rotate(${idx === 0 ? -1.4 : idx === 2 ? 1.4 : 0}deg)`
                  }}
                >
                  <img src={rep.image} alt={rep.title} style={{ objectFit: 'contain' }} />
                </div>
                <figcaption className="font-display" style={{ fontSize: 16, color: 'var(--ink)', lineHeight: 1.3 }}>
                  {rep.title}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 10 (Slide 11) — WHAT DRIVES ME NOW? & CONNECT (#18181A Deep Charcoal)
          Icon-only contact buttons (ZERO text inside buttons!) + QR + verbatim copy
      ====================================================================== */}
      <section
        ref={(el) => { sceneRefs.current[9] = el; }}
        className="chapter-scene"
        style={{ background: SECTIONS[9].bg, color: 'var(--cream)' }}
        aria-label="What Drives Me Now and Connect"
      >
        <div className="scene-inner">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '32px 48px',
              alignItems: 'center'
            }}
          >
            <div>
              <h2 className="font-display" style={{ fontSize: 'clamp(34px, 4.8vw, 56px)', lineHeight: 1.04, fontWeight: 400, margin: '0 0 14px', color: 'var(--cream)' }}>
                {ABIGAIL.connect.title}
              </h2>
              <p style={{ fontSize: 16, lineHeight: 1.6, color: 'var(--cream-soft)', margin: '0 0 20px' }}>
                {ABIGAIL.connect.statement}
              </p>

              <div className="font-display-italic" style={{ fontSize: 15, color: 'var(--crimson-soft)', marginBottom: 10 }}>
                {ABIGAIL.connect.exploreTitle}
              </div>
              <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 7, fontSize: 14.5, lineHeight: 1.45, color: 'var(--cream-soft)' }}>
                {ABIGAIL.connect.explore.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <p className="font-display-italic" style={{ fontSize: 24, lineHeight: 1.25, color: 'var(--cream)', margin: 0 }}>
                {ABIGAIL.connect.cta}
              </p>

              <div style={{ fontSize: 14.5, lineHeight: 1.7, color: 'var(--cream-soft)', paddingTop: 14, borderTop: '1px solid var(--cream-rule)' }}>
                <div><strong style={{ color: 'var(--cream)' }}>Open to:</strong> {ABIGAIL.connect.openTo}</div>
                <div><strong style={{ color: 'var(--cream)' }}>Based in:</strong> {ABIGAIL.connect.basedIn}</div>
                <div>{ABIGAIL.connect.email}</div>
                <div>{ABIGAIL.connect.phone} · {ABIGAIL.connect.linkedinLabel}</div>
              </div>

              {/* Icon-only contact links (ZERO text in buttons!) + QR */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                <a className="icon-btn" href={`mailto:${ABIGAIL.connect.email}`} aria-label="Email Abigail Abad" title={ABIGAIL.connect.email}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="M3 7l9 6 9-6" />
                  </svg>
                </a>

                <a className="icon-btn" href={ABIGAIL.connect.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" title={ABIGAIL.connect.linkedinLabel}>
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
                    <rect x="2" y="9" width="4" height="12" />
                    <circle cx="4" cy="4" r="2" />
                  </svg>
                </a>

                <a className="icon-btn" href={ABIGAIL.connect.phoneHref} aria-label="Phone" title={ABIGAIL.connect.phone}>
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                </a>

                <div style={{ padding: 7, borderRadius: 12, background: '#fff', marginLeft: 8 }}>
                  <img src="./images/linkedin-qr.jpeg" alt="Scan LinkedIn QR" style={{ width: 82, height: 82, display: 'block' }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
