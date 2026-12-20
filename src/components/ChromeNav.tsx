import { SECTIONS } from '../data/abigail';

export function TopChrome({ onJumpTop }: { onJumpTop: () => void }) {
  return (
    <header className="top-chrome">
      <button type="button" className="brand-name-btn" onClick={onJumpTop}>
        Abigail Abad
      </button>
    </header>
  );
}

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
