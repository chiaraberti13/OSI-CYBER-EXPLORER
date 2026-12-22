import { useState, useEffect, type ReactNode } from 'react';
import { Play, Pause, ArrowRight } from 'lucide-react';
import '../ecosystem-layout.css';

/**
 * Learning-flow panel aligned to the shared ecosystem "impostazione" (the
 * Design-System-Cybersecurity document, as carried by the sibling apps): a header
 * row with a "Local demo" status chip, icon-tile nodes joined by a connector line
 * with an accent ring on the active one, a caption under a top rule, a progress
 * track, and a bottom row with Play/Pause autoplay plus the step action and Next.
 * Each app keeps its own content: here the per-step action (open that view).
 */
export function EcosystemFlow({
  steps,
  lang
}: {
  steps: { title: string; description: string; icon: ReactNode; action: ReactNode }[];
  lang: 'it' | 'en';
}) {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const step = steps[active]!;
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(
      () => setActive((a) => (a + 1) % steps.length),
      2600
    );
    return () => window.clearInterval(id);
  }, [playing, steps.length]);
  return (
    <section
      className="eco-flow"
      aria-label={lang === 'it' ? 'Flusso di apprendimento' : 'Learning flow'}
    >
      <div className="eco-flow-top">
        <span>{lang === 'it' ? 'Flusso di apprendimento' : 'Learning flow'}</span>
        <span className="eco-flow-status">
          <i className="eco-dot" aria-hidden="true" />
          {lang === 'it' ? 'Demo locale' : 'Local demo'}
        </span>
      </div>
      <div className="eco-flow-nodes">
        {steps.map((s, i) => (
          <button
            type="button"
            className="eco-flow-node"
            key={s.title}
            aria-pressed={active === i}
            onClick={() => {
              setPlaying(false);
              setActive(i);
            }}
          >
            <span className="eco-tile">{s.icon}</span>
            <strong>{s.title}</strong>
          </button>
        ))}
      </div>
      <p className="eco-flow-caption" aria-live="polite">
        {step.description}
      </p>
      <div className="eco-flow-track" aria-hidden="true">
        <span style={{ width: ((active + 1) / steps.length) * 100 + '%' }} />
      </div>
      <div className="eco-flow-bottom">
        <button
          type="button"
          className="ds-btn"
          aria-pressed={playing}
          onClick={() => setPlaying((p) => !p)}
        >
          {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
          {playing ? (lang === 'it' ? 'Pausa' : 'Pause') : lang === 'it' ? 'Riproduci' : 'Play'}
        </button>
        <div className="eco-flow-next">
          {step.action}
          <button
            type="button"
            className="ds-btn"
            onClick={() => {
              setPlaying(false);
              setActive((active + 1) % steps.length);
            }}
          >
            {lang === 'it' ? 'Passo successivo' : 'Next step'}
            <ArrowRight aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
