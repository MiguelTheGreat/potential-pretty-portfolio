import { SECTIONS } from '../data/abigail';

/**
 * Centered stacked Revision-1 Fraunces wordmark — the ONLY text outside the content.
 */
export function TopChrome({ onJumpTop }: { onJumpTop: () => void }) {
  return (
    <header className="top-chrome">
      <button type="button" className="brand-mark" onClick={onJumpTop} title="Abigail Abad">
        <span className="word-top">abigail</span>
        <span className="word-bot">
          ab<span className="tilted-accent">a</span>d
        </span>
      </button>
    </header>
  );
}

/**
 * Right-edge tiny unlabeled geometric dots (ZERO visible text labels).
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
          aria-label={`Section ${idx + 1}`}
        >
          <span className="rail-dot-core" />
        </button>
      ))}
    </nav>
  );
}
