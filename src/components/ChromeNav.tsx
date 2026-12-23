import { SECTIONS } from '../data/abigail';

/**
 * Centered stacked Revision-1 Fraunces wordmark + whisper-quiet top progress hairline.
 */
export function TopChrome({
  onJumpTop,
  progressBarRef
}: {
  onJumpTop: () => void;
  progressBarRef?: React.RefObject<HTMLDivElement>;
}) {
  return (
    <>
      <div className="scroll-hairline" aria-hidden="true">
        <div ref={progressBarRef} className="scroll-hairline-fill" />
      </div>
      <header className="top-chrome">
        <button type="button" className="brand-mark" onClick={onJumpTop} title="Abigail Abad">
          <span className="word-top">abigail</span>
          <span className="word-bot">
            ab<span className="tilted-accent">a</span>d
          </span>
        </button>
      </header>
    </>
  );
}

/**
 * Right-edge tiny geometric dots — unlabeled at rest, revealing a whisper-quiet
 * chapter tooltip only on hover or keyboard focus.
 */
export function RightRailDots({
  activeIndex,
  onFlyTo
}: {
  activeIndex: number;
  onFlyTo: (index: number) => void;
}) {
  return (
    <nav className="right-dots" aria-label="Portfolio sections">
      {SECTIONS.map((sec, idx) => (
        <button
          key={sec.id}
          type="button"
          className={`rail-dot-btn ${activeIndex === idx ? 'active' : ''}`}
          onClick={() => onFlyTo(idx)}
          aria-label={sec.label}
          aria-current={activeIndex === idx ? 'step' : undefined}
          data-label={sec.label}
        >
          <span className="rail-dot-core" />
        </button>
      ))}
    </nav>
  );
}
