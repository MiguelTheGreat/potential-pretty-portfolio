import { CHAPTERS } from '../data/abigail';

interface ChromeProps {
  activeStop: number;
  autopilot: boolean;
  inspectPlane: boolean;
  onFlyTo: (index: number) => void;
  onToggleAutopilot: () => void;
  onToggleInspect: () => void;
}

export function TopChrome({
  autopilot,
  inspectPlane,
  onFlyTo,
  onToggleAutopilot,
  onToggleInspect
}: ChromeProps) {
  return (
    <header className="top-chrome">
      <button type="button" className="chrome-link" onClick={() => onFlyTo(4)}>
        wins
      </button>

      <button
        type="button"
        className="brand-mark"
        onClick={() => onFlyTo(0)}
        title="Return to Manila Departure"
      >
        <span className="word-top">abigail</span>
        <span className="word-bot">
          ab<span className="tilted-accent">a</span>d
        </span>
      </button>

      <button
        type="button"
        className={`chrome-link ${inspectPlane ? 'is-pill' : ''}`}
        onClick={onToggleInspect}
        title="Orbit around the 3D biplane"
      >
        {inspectPlane ? 'exit 3d tour' : 'tour plane'}
      </button>

      <button
        type="button"
        className={`chrome-link is-pill`}
        onClick={onToggleAutopilot}
      >
        {autopilot ? 'pause flight' : 'autopilot'}
      </button>
    </header>
  );
}

export function RightRailDots({
  activeStop,
  onFlyTo
}: {
  activeStop: number;
  onFlyTo: (index: number) => void;
}) {
  return (
    <nav className="right-dots" aria-label="Flight itinerary">
      {CHAPTERS.map((ch, idx) => (
        <button
          key={ch.id}
          type="button"
          className={`rail-dot-btn ${activeStop === idx ? 'active' : ''}`}
          onClick={() => onFlyTo(idx)}
          aria-label={`Fly to ${ch.shortLabel}`}
        >
          <span className="rail-dot-label">{ch.shortLabel}</span>
          <span className="rail-dot-core" />
        </button>
      ))}
    </nav>
  );
}
