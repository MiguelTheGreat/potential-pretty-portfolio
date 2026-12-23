import { useEffect, useRef } from 'react';

export interface LightboxItem {
  src: string;
  alt: string;
  caption?: string;
}

interface EditorialLightboxProps {
  items: LightboxItem[];
  index: number;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
}

/**
 * Accessible native <dialog> editorial proof viewer.
 * Lets recruiters and art directors inspect strategic reports and campaign decks
 * at full clarity without leaving the portfolio narrative.
 */
export function EditorialLightbox({
  items,
  index,
  onClose,
  onChangeIndex
}: EditorialLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isOpen = items.length > 0 && index >= 0 && index < items.length;
  const activeItem = isOpen ? items[index] : null;
  const hasMultiple = items.length > 1;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (hasMultiple && e.key === 'ArrowRight') {
        e.preventDefault();
        onChangeIndex((index + 1) % items.length);
      } else if (hasMultiple && e.key === 'ArrowLeft') {
        e.preventDefault();
        onChangeIndex((index - 1 + items.length) % items.length);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, hasMultiple, index, items.length, onClose, onChangeIndex]);

  return (
    <dialog
      ref={dialogRef}
      className="editorial-lightbox"
      aria-label={activeItem ? activeItem.alt : 'Portfolio artifact preview'}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      {activeItem && (
        <div className="lightbox-shell">
          <div className="lightbox-bar">
            <div className="lightbox-caption font-display">
              {activeItem.caption || activeItem.alt}
            </div>
            <div className="lightbox-actions">
              {hasMultiple && (
                <span className="lightbox-counter font-display-italic kpi-num">
                  {index + 1} / {items.length}
                </span>
              )}
              <button
                type="button"
                className="icon-btn lightbox-close"
                onClick={onClose}
                aria-label="Close preview"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          <div className="lightbox-stage">
            {hasMultiple && (
              <button
                type="button"
                className="icon-btn lightbox-nav prev"
                onClick={() => onChangeIndex((index - 1 + items.length) % items.length)}
                aria-label="Previous image"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 18l-6-6 6-6" />
                </svg>
              </button>
            )}

            <figure className="lightbox-figure">
              <img src={activeItem.src} alt={activeItem.alt} />
            </figure>

            {hasMultiple && (
              <button
                type="button"
                className="icon-btn lightbox-nav next"
                onClick={() => onChangeIndex((index + 1) % items.length)}
                aria-label="Next image"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 18l6-6-6-6" />
                </svg>
              </button>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
