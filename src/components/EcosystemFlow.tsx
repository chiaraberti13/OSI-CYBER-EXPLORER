import { useState, type ReactNode } from 'react';
import '../ecosystem-layout.css';
export function EcosystemFlow({
  steps,
  lang
}: {
  steps: { title: string; description: string; icon: ReactNode; action: ReactNode }[];
  lang: 'it' | 'en';
}) {
  const [active, setActive] = useState(0);
  const step = steps[active]!;
  return (
    <section className="eco-flow" aria-label={lang === 'it' ? 'Percorso di apprendimento' : 'Learning path'}>
      <div className="eco-flow-nodes">
        {steps.map((s, i) => (
          <button
            type="button"
            className="eco-flow-node"
            key={s.title}
            aria-pressed={active === i}
            onClick={() => setActive(i)}
          >
            <span className="eco-tile">{s.icon}</span>
            <strong>{s.title}</strong>
          </button>
        ))}
      </div>
      <div className="eco-flow-track" aria-hidden="true">
        <span style={{ width: ((active + 1) / steps.length) * 100 + '%' }} />
      </div>
      <h3>{step.title}</h3>
      <p>{step.description}</p>
      <div className="eco-actions">
        {step.action}
        <button className="ds-btn ds-btn--sm" onClick={() => setActive((active + 1) % steps.length)}>
          {lang === 'it' ? 'Successivo' : 'Next'}
        </button>
      </div>
    </section>
  );
}
