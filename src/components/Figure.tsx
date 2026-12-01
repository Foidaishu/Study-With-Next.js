'use client';

import { useEffect, useState } from 'react';
import { FIGURES, type FigureId } from '@/data/figures';

/**
 * A third-party diagram with a plain-language reading guide, a credit line and click-to-enlarge.
 * The image is loaded from its original server. If that fails (offline, blocked), the box says so
 * and links to the source, and the rest of the page still works.
 */
export default function Figure({ id, compact = false }: { id: FigureId; compact?: boolean }) {
  const f = FIGURES[id];
  const [failed, setFailed] = useState(false);
  const [zoom, setZoom] = useState(false);

  useEffect(() => {
    if (!zoom) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setZoom(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoom]);

  return (
    <figure className={`fig${compact ? ' compact' : ''}`}>
      {failed ? (
        <div className="fig-fallback">
          <p>
            The picture could not load, probably because this device is offline. Open it at the source:{' '}
            <a href={f.creditHref} target="_blank" rel="noreferrer">{f.creditLabel}</a>.
          </p>
          <p className="muted">What it shows: {f.alt}</p>
        </div>
      ) : (
        <button type="button" className="fig-img" onClick={() => setZoom(true)} aria-label={`Enlarge: ${f.alt}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={f.src} alt={f.alt} loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} />
          <span className="fig-hint">Click to enlarge</span>
        </button>
      )}
      <figcaption>
        <p><strong>How to read it.</strong> {f.read}</p>
        {f.here && <p><strong>In this project.</strong> {f.here}</p>}
        <p className="fig-credit">
          Diagram: <a href={f.creditHref} target="_blank" rel="noreferrer">{f.creditLabel}</a> by Mozilla contributors, CC BY-SA 2.5.
        </p>
      </figcaption>
      {zoom && !failed && (
        <div className="fig-modal" role="dialog" aria-modal="true" aria-label="Enlarged figure" onClick={() => setZoom(false)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={f.src} alt={f.alt} referrerPolicy="no-referrer" />
          <button type="button" className="btn sm" onClick={() => setZoom(false)}>Close (Esc)</button>
        </div>
      )}
    </figure>
  );
}
