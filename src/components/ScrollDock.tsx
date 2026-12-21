import { useEffect, useState } from 'react';
import { ArrowUp, ArrowDown } from 'lucide-react';
import type { Language } from '../types';
import { uiMessages } from '../i18n';

/**
 * Floating scroll dock: jump to the top or the bottom of the page. Each button
 * appears only when it would do something — "top" once the reader has scrolled a
 * screen or so, "bottom" while a screenful remains below — so a short page shows
 * neither. Smooth scroll honours prefers-reduced-motion. 44px targets and a
 * safe-area offset keep it usable on phones; hidden when printing. Shared,
 * identical pattern across the ecosystem apps.
 */
export function ScrollDock({ language }: { language: Language }) {
  const [canUp, setCanUp] = useState(false);
  const [canDown, setCanDown] = useState(false);
  useEffect(() => {
    const update = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setCanUp(window.scrollY > 600);
      setCanDown(max - window.scrollY > 600);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    // ResizeObserver catches content growth after a route change with no scroll;
    // guard it for environments (e.g. jsdom) that do not provide it.
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    ro?.observe(document.documentElement);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      ro?.disconnect();
    };
  }, []);
  if (!canUp && !canDown) return null;
  const copy = uiMessages(language).app;
  const behavior: ScrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  return (
    <div className="scroll-dock">
      {canUp && (
        <button
          type="button"
          className="ds-btn ds-btn-primary scroll-dock-btn"
          aria-label={copy.scrollTop}
          title={copy.scrollTop}
          onClick={() => window.scrollTo({ top: 0, behavior })}
        >
          <ArrowUp aria-hidden="true" size={20} />
        </button>
      )}
      {canDown && (
        <button
          type="button"
          className="ds-btn ds-btn-primary scroll-dock-btn"
          aria-label={copy.scrollBottom}
          title={copy.scrollBottom}
          onClick={() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior })}
        >
          <ArrowDown aria-hidden="true" size={20} />
        </button>
      )}
    </div>
  );
}
