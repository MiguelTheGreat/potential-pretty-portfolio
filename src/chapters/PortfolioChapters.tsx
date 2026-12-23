import { useEffect, useRef, useState } from 'react';
import { ABIGAIL } from '../data/abigail';
import { StoryCostar } from '../components/StoryCostars';
import type { LightboxItem } from '../components/EditorialLightbox';

interface ChaptersProps {
  sceneRefs: React.MutableRefObject<(HTMLElement | null)[]>;
  activeIndex: number;
  activeCareerEra: number;
  isFlowMode: boolean;
  prefersReducedMotion: boolean;
  onFlyTo: (idx: number) => void;
  onSelectEra: (eraIndex: number) => void;
  onOpenLightbox: (items: LightboxItem[], startIndex?: number) => void;
}

const PILLAR_ICONS = [
  <svg key="0" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#c23932" strokeWidth="2" strokeLinecap="round"><path d="M3 17l6-6 4 4 8-8"/><path d="M17 7h4v4"/></svg>,
  <svg key="1" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#366aa6" strokeWidth="2" strokeLinecap="round"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 19c0-3 2.5-5 6-5s6 2 6 5"/><path d="M15 14.5c2.2.3 4 1.8 4 4.5"/></svg>,
  <svg key="2" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#b57722" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="8"/><path d="M12 8v8M8 12h8"/></svg>,
  <svg key="3" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2c7a5b" strokeWidth="2" strokeLinecap="round"><path d="M6 7h12l-1.5 11h-9L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>
];

const EXPAND_ICON = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
  </svg>
);

/**
 * Restrained editorial count-up for numeric KPIs (20M+, 357M+, +130 bps, +2.3%, 203, 60%).
 * Triggers once when its chapter becomes active; settles immediately under reduced motion.
 */
function CountUpMetric({
  value,
  active,
  reducedMotion
}: {
  value: string;
  active: boolean;
  reducedMotion: boolean;
}) {
  const [display, setDisplay] = useState(value);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (reducedMotion || !active) {
      if (reducedMotion) setDisplay(value);
      return;
    }

    const match = value.match(/^([^0-9]*)(\d+(?:\.\d+)?)(.*)$/);
    if (!match) {
      setDisplay(value);
      return;
    }

    const [, prefix, numStr, suffix] = match;
    const target = parseFloat(numStr);
    // Keep rank-style "#1" crisp without counting from 0
    if (prefix.trim() === '#' || target <= 3 && !numStr.includes('.')) {
      setDisplay(value);
      return;
    }

    if (hasAnimatedRef.current) {
      setDisplay(value);
      return;
    }
    hasAnimatedRef.current = true;

    const decimals = numStr.includes('.') ? numStr.split('.')[1].length : 0;
    const duration = 680;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = target * eased;
      const formatted = decimals > 0 ? current.toFixed(decimals) : String(Math.round(current));
      setDisplay(`${prefix}${formatted}${suffix}`);
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setDisplay(value);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, reducedMotion, value]);

  return <span className="kpi-num">{display}</span>;
}

export function PortfolioChapters({
  sceneRefs,
  activeIndex,
  activeCareerEra,
  isFlowMode,
  prefersReducedMotion,
  onFlyTo,
  onSelectEra,
  onOpenLightbox
}: ChaptersProps) {
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);

  const era = ABIGAIL.career.eras[activeCareerEra] ?? ABIGAIL.career.eras[0];
  const row1Awards = [...ABIGAIL.awards.items.slice(0, 4), ...ABIGAIL.awards.items.slice(0, 4)];
  const row2Awards = [...ABIGAIL.awards.items.slice(4, 8), ...ABIGAIL.awards.items.slice(4, 8)];

  const handleCopy = (field: 'email' | 'phone', text: string) => {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(text).then(() => {
      setCopiedField(field);
      window.setTimeout(() => {
        setCopiedField((cur) => (cur === field ? null : cur));
      }, 1800);
    }).catch(() => {});
  };

  const panteneGallery: LightboxItem[] = [
    {
      src: './images/pantene-1.jpeg',
      alt: 'Pantene Thailand #1 Twitter Trend',
      caption: 'Pantene’s “See Beauty Not Gender” — #1 Twitter Trend'
    },
    {
      src: './images/pantene-2.jpeg',
      alt: 'Pantene Thailand National Channels and Masthead',
      caption: 'Pantene’s “See Beauty Not Gender” — National Channels & Masthead'
    }
  ];

  const maggiGallery: LightboxItem[] = [
    {
      src: './images/maggi-pasko.jpeg',
      alt: 'Get Pasko Ready with Maggi YouTube Brand Spotlight deck',
      caption: ABIGAIL.maggi.caption
    }
  ];

  const speakingGallery: LightboxItem[] = [
    {
      src: './images/youtube-spotlight.jpeg',
      alt: 'YouTube Brand Spotlight Speaker',
      caption: ABIGAIL.speaking.items[0].title
    },
    {
      src: './images/nestle-meta-summit.jpeg',
      alt: 'Nestlé x Meta Summit 2026',
      caption: ABIGAIL.speaking.items[1].title
    }
  ];

  const openReportLightbox = (rep: (typeof ABIGAIL.mind.reports)[number]) => {
    const gallery = 'gallery' in rep && Array.isArray(rep.gallery) ? rep.gallery : [rep.image];
    const items: LightboxItem[] = gallery.map((src, i) => ({
      src,
      alt: rep.title,
      caption: gallery.length > 1 ? `${rep.title} (${i + 1}/${gallery.length})` : rep.title
    }));
    onOpenLightbox(items, 0);
  };

  return (
    <>
      {/* =====================================================================
          SECTION 1 (Slide 1) — COVER (Transparent over #FFF6F0 — Plane flies behind!)
      ====================================================================== */}
      <section
        ref={(el) => { sceneRefs.current[0] = el; }}
        className="chapter-scene"
        style={{ color: 'var(--ink)' }}
        aria-label="Cover"
      >
        <div className="scene-inner-narrow" style={{ textAlign: 'center' }}>
          <p
            data-beat="eyebrow"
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
            data-beat="headline"
            className="font-display"
            style={{
              fontSize: 'clamp(50px, 8vw, 102px)',
              lineHeight: 0.96,
              fontWeight: 400,
              margin: '0 0 12px',
              color: 'var(--ink)'
            }}
          >
            {ABIGAIL.cover.name}
          </h1>

          <p
            data-beat="body"
            className="font-display-italic"
            style={{
              fontSize: 'clamp(22px, 2.8vw, 34px)',
              color: 'var(--crimson)',
              margin: '0 0 26px'
            }}
          >
            {ABIGAIL.cover.subtitle}
          </p>

          <p data-beat="body" style={{ fontSize: 'clamp(16px, 1.5vw, 19px)', fontWeight: 500, color: 'var(--ink)', margin: '0 0 6px' }}>
            {ABIGAIL.cover.role}
          </p>
          <p data-beat="metric" style={{ fontSize: 'clamp(14px, 1.25vw, 16px)', color: 'var(--ink-soft)', margin: 0 }}>
            {ABIGAIL.cover.markets}
          </p>
        </div>

        {/* Expressive Runway Marshaller standing right beside the lower-left cloud bank! */}
        <StoryCostar
          variant="marshaller"
          active={isFlowMode || activeIndex === 0}
          className="costar-cover"
          style={{ position: 'absolute', left: '11%', bottom: 18, zIndex: 4 }}
        />

        {/* Icon-only downward chevron */}
        <div className="cover-scroll-cue" style={{ position: 'absolute', bottom: 26, left: '50%', transform: 'translateX(-50%)' }}>
          <button
            type="button"
            className="icon-btn on-light bob-down"
            onClick={() => onFlyTo(1)}
            aria-label="Scroll to About"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 5v14M5 12l7 7 7-7" />
            </svg>
          </button>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2 (Slide 2) — HI, I'M ABBY (#E8F3FC)
          Graceful editorial portrait split + GenieStudio pastel medallions + PonPon balloons!
      ====================================================================== */}
      <section
        ref={(el) => { sceneRefs.current[1] = el; }}
        className="chapter-scene"
        style={{ color: 'var(--ink)' }}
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
            <div data-beat="media" style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 350, position: 'relative' }}>
              <div style={{ position: 'relative', maxWidth: 300 }}>
                <StoryCostar
                  variant="strategist"
                  active={isFlowMode || activeIndex === 1}
                  style={{ position: 'absolute', top: -92, right: -28, zIndex: 5 }}
                />
                <div className="editorial-photo cruise-depth-a" style={{ aspectRatio: '4 / 4.2', maxWidth: 300, transform: 'rotate(-1.8deg)' }}>
                  <img src="./images/abby-portrait.jpeg" alt="Maria Abigail Abad" fetchPriority="high" />
                </div>
              </div>
              <p className="font-display-italic" style={{ fontSize: 17.5, lineHeight: 1.45, color: 'var(--ink)', margin: 0 }}>
                {ABIGAIL.about.quote}
              </p>
            </div>

            <div>
              <p data-beat="eyebrow" style={{ fontSize: 13, letterSpacing: '0.12em', fontWeight: 700, color: 'var(--crimson)', margin: '0 0 8px' }}>
                {ABIGAIL.about.fullName.toUpperCase()} · {ABIGAIL.about.role.toUpperCase()}
              </p>
              <h2 data-beat="headline" className="font-display" style={{ fontSize: 'clamp(34px, 4.4vw, 54px)', lineHeight: 1.04, fontWeight: 400, margin: '0 0 14px' }}>
                {ABIGAIL.about.greeting}
              </h2>
              <p data-beat="body" style={{ fontSize: 15.5, lineHeight: 1.6, color: 'var(--ink-soft)', margin: '0 0 22px' }}>
                {ABIGAIL.about.bio}
              </p>

              <div
                data-beat="metric"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: '16px 24px',
                  paddingTop: 16,
                  borderTop: '1px solid var(--ink-rule)'
                }}
              >
                {ABIGAIL.about.pillars.map((p, idx) => (
                  <div key={p.title} style={{ display: 'flex', alignItems: 'flex-start', gap: 11 }}>
                    <span className="pillar-medallion" style={{ background: p.color }}>
                      {PILLAR_ICONS[idx]}
                    </span>
                    <div>
                      <div className="font-display" style={{ fontSize: 15.5, fontWeight: 600, color: 'var(--ink)', marginBottom: 3 }}>
                        {p.title}
                      </div>
                      <p style={{ fontSize: 13.5, lineHeight: 1.48, color: 'var(--ink-soft)', margin: 0 }}>{p.body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 3 (Slide 3) — CAREER PATH (#FFF6F0)
          Stylized 2.5D Rotating APAC Globe on the right + PonPon alternating high-contrast era panel on the left!
      ====================================================================== */}
      <section
        ref={(el) => { sceneRefs.current[2] = el; }}
        className="chapter-scene"
        style={{ color: 'var(--ink)' }}
        aria-label="Career Path"
      >
        <div className="scene-inner">
          <div style={{ maxWidth: 560 }}>
            <div data-beat="eyebrow" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '8px 22px', marginBottom: 6 }}>
              <p style={{ fontSize: 13, letterSpacing: '0.14em', fontWeight: 700, color: 'var(--crimson)', margin: 0 }}>
                {ABIGAIL.career.eyebrow}
              </p>
              <div style={{ display: 'flex', gap: 16, fontSize: 13, color: 'var(--ink-soft)' }}>
                {ABIGAIL.career.stats.map((s) => (
                  <span key={s.label}>
                    <strong className="font-display kpi-num" style={{ color: 'var(--crimson)', fontSize: 16 }}>{s.value}</strong> {s.label}
                  </span>
                ))}
              </div>
            </div>

            <h2 data-beat="headline" className="font-display" style={{ fontSize: 'clamp(32px, 4.4vw, 52px)', lineHeight: 1.03, fontWeight: 400, margin: '0 0 10px' }}>
              {ABIGAIL.career.title}
            </h2>
            <p data-beat="body" style={{ fontSize: 14.5, lineHeight: 1.5, color: 'var(--ink-soft)', margin: '0 0 18px' }}>
              {ABIGAIL.career.subtitle}
            </p>

            {/* In reduced-motion flow mode, show all 4 eras stacked cleanly; otherwise show the synced rotating era panel */}
            {prefersReducedMotion ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 16 }}>
                {ABIGAIL.career.eras.map((item) => (
                  <div
                    key={item.id}
                    className={item.theme === 'dark' ? 'ponpon-panel-dark' : 'ponpon-panel-light'}
                  >
                    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12, marginBottom: 10 }}>
                      <div className="font-display" style={{ fontSize: 24, lineHeight: 1 }}>
                        {item.city}, <span className="font-display-italic" style={{ color: item.theme === 'dark' ? 'var(--crimson-soft)' : 'var(--crimson)' }}>{item.country}</span>
                      </div>
                      <div className="font-display-italic" style={{ fontSize: 13, opacity: 0.8 }}>
                        {item.span}
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {item.roles.map((r) => (
                        <div
                          key={r.period}
                          style={{
                            paddingLeft: 14,
                            borderLeft: `2px solid ${item.theme === 'dark' ? 'var(--crimson-soft)' : 'var(--crimson)'}`
                          }}
                        >
                          <div className="font-display-italic" style={{ fontSize: 12.5, opacity: 0.78 }}>{r.period}</div>
                          <div className="font-display" style={{ fontSize: 17, fontWeight: 500 }}>{r.role}</div>
                          <div style={{ fontSize: 14, opacity: 0.84 }}>{r.company}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <>
                <div
                  key={era.id}
                  data-beat="metric"
                  className={`${era.theme === 'dark' ? 'ponpon-panel-dark' : 'ponpon-panel-light'} era-card-enter`}
                  style={{
                    '--era-tilt': `${activeCareerEra % 2 === 0 ? -1.4 : 1.4}deg`,
                    transform: `rotate(${activeCareerEra % 2 === 0 ? -1.4 : 1.4}deg)`,
                    marginBottom: 16
                  } as React.CSSProperties}
                >
                  <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12, marginBottom: 12 }}>
                    <div className="font-display" style={{ fontSize: 28, lineHeight: 1 }}>
                      {era.city}, <span className="font-display-italic" style={{ color: era.theme === 'dark' ? 'var(--crimson-soft)' : 'var(--crimson)' }}>{era.country}</span>
                    </div>
                    <div className="font-display-italic" style={{ fontSize: 13.5, opacity: 0.8 }}>
                      {era.span}
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {era.roles.map((r) => (
                      <div
                        key={r.period}
                        style={{
                          paddingLeft: 14,
                          borderLeft: `2px solid ${era.theme === 'dark' ? 'var(--crimson-soft)' : 'var(--crimson)'}`
                        }}
                      >
                        <div className="font-display-italic" style={{ fontSize: 12.5, opacity: 0.78 }}>
                          {r.period}
                        </div>
                        <div className="font-display" style={{ fontSize: 18, fontWeight: 500 }}>
                          {r.role}
                        </div>
                        <div style={{ fontSize: 14, opacity: 0.84 }}>{r.company}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Era selector: unlabeled dots on desktop, compact city pills on mobile flow */}
                <div className={isFlowMode ? 'era-pills-row' : 'era-dots-row'} style={{ marginBottom: 14 }}>
                  {ABIGAIL.career.eras.map((e, idx) => (
                    <button
                      key={e.id}
                      type="button"
                      className={`${isFlowMode ? 'era-pill' : 'era-dot'} ${activeCareerEra === idx ? 'active' : ''}`}
                      onClick={() => onSelectEra(idx)}
                      aria-label={`${e.city} (${e.span})`}
                      title={`${e.city} · ${e.span}`}
                    >
                      {isFlowMode ? e.city : null}
                    </button>
                  ))}
                </div>
              </>
            )}

            <div data-beat="body" style={{ fontSize: 13, color: 'var(--ink-soft)', lineHeight: 1.48 }}>
              {ABIGAIL.career.education[0]} · {ABIGAIL.career.education[1]}
            </div>
            <p data-beat="body" className="font-display-italic" style={{ fontSize: 14.5, color: 'var(--ink)', margin: '8px 0 0' }}>
              {ABIGAIL.career.quote}
            </p>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 4 (Slide 4) — AWARDS & RECOGNITIONS (#F6D9E1)
          GenieStudio Dual-Row Continuous Playful Marquee of Tilted Airmail Stamps!
      ====================================================================== */}
      <section
        ref={(el) => { sceneRefs.current[3] = el; }}
        className="chapter-scene"
        style={{ color: 'var(--ink)' }}
        aria-label="Awards and Recognitions"
      >
        <div className="scene-inner" style={{ paddingBottom: 14, textAlign: 'center', position: 'relative' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 18, flexWrap: 'wrap' }}>
            <div>
              <h2 data-beat="headline" className="font-display" style={{ fontSize: 'clamp(36px, 5vw, 62px)', lineHeight: 1.02, fontWeight: 400, margin: '0 0 8px' }}>
                {ABIGAIL.awards.title}
              </h2>
              <p data-beat="body" className="font-display-italic" style={{ fontSize: 18, color: 'var(--crimson)', margin: '0 0 18px' }}>
                {ABIGAIL.awards.subtitle}
              </p>
            </div>
            <StoryCostar variant="celebrant" active={isFlowMode || activeIndex === 3} style={{ marginTop: -12 }} />
          </div>
        </div>

        <div data-beat="media" className="marquee-wrap">
          <div className="marquee-track">
            {row1Awards.map((a, i) => (
              <div
                key={`r1-${i}`}
                className="award-stamp"
                style={{ background: a.tint, transform: `rotate(${i % 2 === 0 ? -1.8 : 1.8}deg)` }}
              >
                <div className="font-display-italic kpi-num" style={{ fontSize: 13, color: 'var(--crimson)', marginBottom: 4 }}>
                  0{(i % 4) + 1}
                </div>
                <div className="font-display" style={{ fontSize: 20, lineHeight: 1.18, color: 'var(--ink)', marginBottom: 5 }}>
                  {a.title}
                </div>
                <div style={{ fontSize: 13.5, color: 'var(--ink-soft)' }}>{a.detail}</div>
              </div>
            ))}
          </div>

          <div className="marquee-track reverse">
            {row2Awards.map((a, i) => (
              <div
                key={`r2-${i}`}
                className="award-stamp"
                style={{ background: a.tint, transform: `rotate(${i % 2 === 0 ? 1.6 : -1.6}deg)` }}
              >
                <div className="font-display-italic kpi-num" style={{ fontSize: 13, color: 'var(--crimson)', marginBottom: 4 }}>
                  0{(i % 4) + 5}
                </div>
                <div className="font-display" style={{ fontSize: 20, lineHeight: 1.18, color: 'var(--ink)', marginBottom: 5 }}>
                  {a.title}
                </div>
                <div style={{ fontSize: 13.5, color: 'var(--ink-soft)' }}>{a.detail}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 5 (Slide 5) — PANTENE SPOTLIGHT (#FDF3DE)
      ====================================================================== */}
      <section
        ref={(el) => { sceneRefs.current[4] = el; }}
        className="chapter-scene"
        style={{ color: 'var(--ink)' }}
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
              <p data-beat="eyebrow" style={{ fontSize: 13, letterSpacing: '0.14em', fontWeight: 700, color: 'var(--crimson)', margin: '0 0 6px' }}>
                {ABIGAIL.pantene.eyebrow.toUpperCase()} · {ABIGAIL.pantene.markets.toUpperCase()}
              </p>
              <h2 data-beat="headline" className="font-display" style={{ fontSize: 'clamp(28px, 3.8vw, 46px)', lineHeight: 1.06, fontWeight: 400, margin: '0 0 10px' }}>
                {ABIGAIL.pantene.title}
              </h2>
              <p data-beat="body" className="font-display-italic" style={{ fontSize: 15, color: 'var(--ink-soft)', margin: '0 0 12px' }}>
                {ABIGAIL.pantene.subtitle}
              </p>
              <p data-beat="body" style={{ fontSize: 14.5, lineHeight: 1.55, color: 'var(--ink-soft)', margin: '0 0 10px' }}>
                <strong style={{ color: 'var(--ink)' }}>My Role:</strong> {ABIGAIL.pantene.role}
              </p>
              <p data-beat="body" style={{ fontSize: 14.5, lineHeight: 1.55, color: 'var(--ink-soft)', margin: '0 0 18px' }}>
                <strong style={{ color: 'var(--ink)' }}>Brand Challenge:</strong> {ABIGAIL.pantene.challenge}
              </p>

              <div
                data-beat="metric"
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
                    <div className="font-display" style={{ fontSize: 28, color: 'var(--crimson)', lineHeight: 1.02 }}>
                      <CountUpMetric value={m.value} active={activeIndex === 4 || isFlowMode} reducedMotion={prefersReducedMotion} />
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--ink-soft)' }}>{m.label}</div>
                  </div>
                ))}
              </div>

              <div data-beat="body" style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, marginTop: 10 }}>
                <p style={{ fontSize: 13.5, lineHeight: 1.5, color: 'var(--ink-soft)', margin: 0, flex: 1 }}>
                  {ABIGAIL.pantene.highlights.join(' · ')}
                </p>
                <StoryCostar variant="director" active={isFlowMode || activeIndex === 4} style={{ flexShrink: 0, marginBottom: -14 }} />
              </div>
            </div>

            <div data-beat="media" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <button
                type="button"
                className="editorial-photo inspectable-frame cruise-depth-a"
                style={{ transform: 'rotate(-2deg)' }}
                onClick={() => onOpenLightbox(panteneGallery, 0)}
                aria-label="Inspect Pantene Thailand #1 Twitter Trend visual"
              >
                <img src="./images/pantene-1.jpeg" alt="Pantene Thailand #1 Twitter Trend" loading="lazy" decoding="async" />
                <span className="inspect-badge">{EXPAND_ICON}</span>
              </button>
              <button
                type="button"
                className="editorial-photo inspectable-frame cruise-depth-b"
                style={{ transform: 'rotate(1.8deg)' }}
                onClick={() => onOpenLightbox(panteneGallery, 1)}
                aria-label="Inspect Pantene Thailand National Channels and Masthead visual"
              >
                <img src="./images/pantene-2.jpeg" alt="Pantene Thailand National Channels and Masthead" loading="lazy" decoding="async" />
                <span className="inspect-badge">{EXPAND_ICON}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 6 (Slide 6) — MAGGI PASKO CASE STUDY (#FFF6F0)
      ====================================================================== */}
      <section
        ref={(el) => { sceneRefs.current[5] = el; }}
        className="chapter-scene"
        style={{ color: 'var(--ink)' }}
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
              <p data-beat="eyebrow" style={{ fontSize: 13, letterSpacing: '0.14em', fontWeight: 700, color: 'var(--crimson)', margin: '0 0 6px' }}>
                {ABIGAIL.maggi.eyebrow}
              </p>
              <h2 data-beat="headline" className="font-display" style={{ fontSize: 'clamp(28px, 3.8vw, 46px)', lineHeight: 1.06, fontWeight: 400, margin: '0 0 12px' }}>
                {ABIGAIL.maggi.title}
              </h2>
              <p data-beat="body" style={{ fontSize: 15, lineHeight: 1.55, color: 'var(--ink-soft)', margin: '0 0 12px' }}>
                {ABIGAIL.maggi.subtitle}
              </p>
              <p data-beat="body" style={{ fontSize: 14.5, lineHeight: 1.55, color: 'var(--ink-soft)', margin: '0 0 18px' }}>
                <strong style={{ color: 'var(--ink)' }}>The Approach:</strong> {ABIGAIL.maggi.approach}
              </p>

              <div
                data-beat="metric"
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
                    <div className="font-display" style={{ fontSize: 28, color: 'var(--crimson)', lineHeight: 1.02 }}>
                      <CountUpMetric value={m.value} active={activeIndex === 5 || isFlowMode} reducedMotion={prefersReducedMotion} />
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--ink-soft)' }}>{m.label}</div>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: 10 }}>
                <StoryCostar variant="chef" active={isFlowMode || activeIndex === 5} />
              </div>
            </div>

            <div data-beat="media">
              <button
                type="button"
                className="editorial-photo inspectable-frame cruise-depth-a"
                style={{ marginBottom: 12, transform: 'rotate(1.6deg)' }}
                onClick={() => onOpenLightbox(maggiGallery, 0)}
                aria-label="Inspect Get Pasko Ready with Maggi campaign slide"
              >
                <img src="./images/maggi-pasko.jpeg" alt="Get Pasko Ready with Maggi YouTube Brand Spotlight deck" loading="lazy" decoding="async" />
                <span className="inspect-badge">{EXPAND_ICON}</span>
              </button>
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
          SECTION 7 (Slide 7) — TOP WINS THAT MATTER (#E8F3FC)
          PonPon Alternating High-Contrast Tilted Panels (Deep Charcoal & Crisp White)!
      ====================================================================== */}
      <section
        ref={(el) => { sceneRefs.current[6] = el; }}
        className="chapter-scene"
        style={{ color: 'var(--ink)' }}
        aria-label="Top Wins That Matter"
      >
        <div className="scene-inner">
          <p data-beat="eyebrow" style={{ fontSize: 13, letterSpacing: '0.14em', fontWeight: 700, color: 'var(--crimson)', margin: '0 0 6px' }}>
            {ABIGAIL.wins.eyebrow}
          </p>
          <h2 data-beat="headline" className="font-display" style={{ fontSize: 'clamp(34px, 4.6vw, 54px)', lineHeight: 1.04, fontWeight: 400, margin: '0 0 8px' }}>
            {ABIGAIL.wins.title}
          </h2>
          <p data-beat="body" style={{ fontSize: 15.5, lineHeight: 1.5, color: 'var(--ink-soft)', maxWidth: 720, margin: '0 0 24px' }}>
            {ABIGAIL.wins.subtitle}
          </p>

          <div
            data-beat="media"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '22px 28px',
              maxWidth: 960
            }}
          >
            {ABIGAIL.wins.items.map((w, i) => (
              <div
                key={w.title}
                className={`${w.theme === 'dark' ? 'ponpon-panel-dark' : 'ponpon-panel-light'} ${i % 2 === 0 ? 'cruise-depth-a' : 'cruise-depth-b'}`}
                style={{
                  position: 'relative',
                  transform: `rotate(${i % 2 === 0 ? -1.8 : 1.8}deg) translateY(${i % 2 === 1 ? 10 : 0}px)`
                }}
              >
                {i === 1 && (
                  <StoryCostar
                    variant="perched-analyst"
                    active={isFlowMode || activeIndex === 6}
                    style={{ position: 'absolute', top: -102, right: 16, zIndex: 6 }}
                  />
                )}
                <div
                  className="font-display-italic kpi-num"
                  style={{
                    fontSize: 13,
                    color: w.theme === 'dark' ? 'var(--crimson-soft)' : 'var(--crimson)',
                    marginBottom: 6
                  }}
                >
                  0{i + 1} · {w.org}
                </div>
                <h3 className="font-display" style={{ fontSize: 22, fontWeight: 500, margin: '0 0 8px' }}>
                  {w.title}
                </h3>
                <p style={{ fontSize: 14.5, lineHeight: 1.55, opacity: 0.85, margin: 0 }}>{w.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 8 (Slide 8) — THOUGHT LEADERSHIP & SPEAKING (#18181A)
      ====================================================================== */}
      <section
        ref={(el) => { sceneRefs.current[7] = el; }}
        className="chapter-scene"
        style={{ color: 'var(--cream)' }}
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
              <p data-beat="eyebrow" style={{ fontSize: 13, letterSpacing: '0.14em', fontWeight: 700, color: 'var(--crimson-soft)', margin: '0 0 8px' }}>
                {ABIGAIL.speaking.eyebrow}
              </p>
              <h2 data-beat="headline" className="font-display" style={{ fontSize: 'clamp(32px, 4.4vw, 52px)', lineHeight: 1.05, fontWeight: 400, margin: '0 0 12px', color: 'var(--cream)' }}>
                {ABIGAIL.speaking.title}
              </h2>
              <p data-beat="body" className="font-display-italic" style={{ fontSize: 16, lineHeight: 1.5, color: 'var(--cream-soft)', margin: '0 0 22px' }}>
                {ABIGAIL.speaking.quote}
              </p>

              <div data-beat="metric" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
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

            <div data-beat="media" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <button
                type="button"
                className="editorial-photo-dark inspectable-frame cruise-depth-a"
                style={{ transform: 'rotate(-2.4deg)' }}
                onClick={() => onOpenLightbox(speakingGallery, 0)}
                aria-label="Inspect YouTube Brand Spotlight speaking photo"
              >
                <img src="./images/youtube-spotlight.jpeg" alt="YouTube Brand Spotlight Speaker" loading="lazy" decoding="async" />
                <span className="inspect-badge dark">{EXPAND_ICON}</span>
              </button>
              <button
                type="button"
                className="editorial-photo-dark inspectable-frame cruise-depth-b"
                style={{ transform: 'rotate(2.4deg) translateY(16px)' }}
                onClick={() => onOpenLightbox(speakingGallery, 1)}
                aria-label="Inspect Nestlé x Meta Summit 2026 photo"
              >
                <img src="./images/nestle-meta-summit.jpeg" alt="Nestlé x Meta Summit 2026" loading="lazy" decoding="async" />
                <span className="inspect-badge dark">{EXPAND_ICON}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 9 (Slide 10) — INSIDE MY STRATEGIC MIND (#F6D9E1)
          GenieStudio Curved Staggered Showcase Arc for all 3 authentic reports!
      ====================================================================== */}
      <section
        ref={(el) => { sceneRefs.current[8] = el; }}
        className="chapter-scene"
        style={{ color: 'var(--ink)' }}
        aria-label="Inside My Strategic Mind"
      >
        <div className="scene-inner" style={{ textAlign: 'center' }}>
          <h2 data-beat="headline" className="font-display" style={{ fontSize: 'clamp(34px, 4.6vw, 54px)', lineHeight: 1.04, fontWeight: 400, margin: '0 0 8px' }}>
            {ABIGAIL.mind.title}
          </h2>
          <p data-beat="body" style={{ fontSize: 16, lineHeight: 1.5, color: 'var(--ink-soft)', maxWidth: 680, margin: '0 auto 30px' }}>
            {ABIGAIL.mind.subtitle}
          </p>

          <div
            data-beat="media"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: 24,
              alignItems: 'start',
              textAlign: 'left'
            }}
          >
            {ABIGAIL.mind.reports.map((rep, idx) => (
              <figure
                key={rep.title}
                style={{
                  margin: 0,
                  transform: `translateY(${idx === 1 ? -14 : 10}px)`
                }}
              >
                <button
                  type="button"
                  className={`editorial-photo inspectable-frame ${idx === 1 ? 'cruise-depth-b' : 'cruise-depth-a'}`}
                  style={{
                    aspectRatio: '16 / 10',
                    marginBottom: 12,
                    background: '#fff',
                    transform: `rotate(${idx === 0 ? -3.2 : idx === 2 ? 3.2 : 0}deg)`
                  }}
                  onClick={() => openReportLightbox(rep)}
                  aria-label={`Inspect ${rep.title}`}
                >
                  <img src={rep.image} alt={rep.title} style={{ objectFit: 'contain' }} loading="lazy" decoding="async" />
                  <span className="inspect-badge">{EXPAND_ICON}</span>
                </button>
                <figcaption className="font-display" style={{ fontSize: 16, color: 'var(--ink)', lineHeight: 1.3, textAlign: 'center' }}>
                  {rep.title}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 10 (Slide 11) — WHAT DRIVES ME NOW? & CONNECT (#18181A)
      ====================================================================== */}
      <section
        ref={(el) => { sceneRefs.current[9] = el; }}
        className="chapter-scene"
        style={{ color: 'var(--cream)' }}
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
              <h2 data-beat="headline" className="font-display" style={{ fontSize: 'clamp(34px, 4.8vw, 56px)', lineHeight: 1.04, fontWeight: 400, margin: '0 0 14px', color: 'var(--cream)' }}>
                {ABIGAIL.connect.title}
              </h2>
              <p data-beat="body" style={{ fontSize: 16, lineHeight: 1.6, color: 'var(--cream-soft)', margin: '0 0 20px' }}>
                {ABIGAIL.connect.statement}
              </p>

              <div data-beat="metric" className="font-display-italic" style={{ fontSize: 15, color: 'var(--crimson-soft)', marginBottom: 10 }}>
                {ABIGAIL.connect.exploreTitle}
              </div>
              <ul data-beat="metric" style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 7, fontSize: 14.5, lineHeight: 1.45, color: 'var(--cream-soft)' }}>
                {ABIGAIL.connect.explore.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div data-beat="media" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <p className="font-display-italic" style={{ fontSize: 24, lineHeight: 1.25, color: 'var(--cream)', margin: 0 }}>
                {ABIGAIL.connect.cta}
              </p>

              <div style={{ fontSize: 14.5, lineHeight: 1.7, color: 'var(--cream-soft)', paddingTop: 14, borderTop: '1px solid var(--cream-rule)' }}>
                <div><strong style={{ color: 'var(--cream)' }}>Open to:</strong> {ABIGAIL.connect.openTo}</div>
                <div><strong style={{ color: 'var(--cream)' }}>Based in:</strong> {ABIGAIL.connect.basedIn}</div>
                <div>
                  <button
                    type="button"
                    className="copy-inline-btn"
                    onClick={() => handleCopy('email', ABIGAIL.connect.email)}
                    title="Copy email address"
                  >
                    {ABIGAIL.connect.email}
                    {copiedField === 'email' && <span className="copied-pill">Copied</span>}
                  </button>
                </div>
                <div>
                  <button
                    type="button"
                    className="copy-inline-btn"
                    onClick={() => handleCopy('phone', ABIGAIL.connect.phone)}
                    title="Copy phone number"
                  >
                    {ABIGAIL.connect.phone}
                    {copiedField === 'phone' && <span className="copied-pill">Copied</span>}
                  </button>
                  {' · '}
                  {ABIGAIL.connect.linkedinLabel}
                </div>
              </div>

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
                  <img src="./images/linkedin-qr.jpeg" alt="Scan LinkedIn QR" loading="lazy" decoding="async" style={{ width: 82, height: 82, display: 'block' }} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Goggled Finale Aviator waving beside the starry runway (click for celebratory barrel roll!) */}
        <StoryCostar
          variant="aviator"
          active={isFlowMode || activeIndex === 9}
          className="costar-connect"
          style={{ position: 'absolute', right: '18%', bottom: 20, zIndex: 4 }}
        />
      </section>
    </>
  );
}
