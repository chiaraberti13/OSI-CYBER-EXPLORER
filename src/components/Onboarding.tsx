import { useEffect, useRef, useState } from 'react';
import type { Language } from '../types';

/**
 * First-visit welcome intro, mirroring the sibling apps: a 3-step modal built on
 * the native <dialog>, dismissed to localStorage so it shows once. Content is
 * inlined bilingually so no i18n catalog changes are needed.
 */
const STEPS: Record<Language, [string, string][]> = {
  it: [
    [
      'Benvenuto in OSI Cyber Explorer',
      'Esplora come funzionano reti e protocolli, livello per livello, con laboratori interattivi su dati sintetici.'
    ],
    [
      'Studia, esplora, verifica',
      'Parti dal Manuale, prova i laboratori nella Pratica e mettiti alla prova nella Verifica. È un laboratorio esplorativo: non simula l’esame.'
    ],
    [
      'Privacy e sicurezza',
      'Tutto gira nel browser con dati sintetici: nessun accesso a reti o sistemi reali e nessun dato lascia il dispositivo.'
    ]
  ],
  en: [
    [
      'Welcome to OSI Cyber Explorer',
      'Explore how networks and protocols work, layer by layer, with interactive labs on synthetic data.'
    ],
    [
      'Study, explore, review',
      'Start from the Manual, try the labs in Practice and test yourself in the Assessment. It is an exploratory lab: it does not simulate the exam.'
    ],
    [
      'Privacy and safety',
      'Everything runs in the browser on synthetic data: no access to real networks or systems, and no data leaves your device.'
    ]
  ]
};
const LABELS: Record<
  Language,
  { skip: string; back: string; next: string; done: string; step: (n: number, t: number) => string }
> = {
  it: { skip: 'Salta', back: 'Indietro', next: 'Avanti', done: 'Inizia', step: (n, t) => `${n} / ${t}` },
  en: { skip: 'Skip', back: 'Back', next: 'Next', done: 'Start', step: (n, t) => `${n} / ${t}` }
};

export default function Onboarding({ language, onDone }: { language: Language; onDone: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState(0);
  const steps = STEPS[language];
  const l = LABELS[language];
  const total = steps.length;
  useEffect(() => {
    const d = ref.current;
    if (!d || typeof d.showModal !== 'function') return; // jsdom has no showModal
    if (!d.open) d.showModal();
    return () => {
      try {
        if (d.open) d.close();
      } catch {
        /* already closed */
      }
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="onb"
      aria-labelledby="onb-title"
      onCancel={(e) => {
        e.preventDefault();
        onDone();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onDone();
      }}
    >
      <div className="onb-card">
        <p className="onb-step">{l.step(step + 1, total)}</p>
        <h2 id="onb-title">{steps[step][0]}</h2>
        <p className="onb-body">{steps[step][1]}</p>
        <div className="onb-actions">
          <button type="button" className="ds-btn" onClick={onDone}>
            {l.skip}
          </button>
          <span className="onb-spacer" />
          {step > 0 && (
            <button type="button" className="ds-btn" onClick={() => setStep((s) => s - 1)}>
              {l.back}
            </button>
          )}
          {step < total - 1 ? (
            <button type="button" className="ds-btn ds-btn-primary" onClick={() => setStep((s) => s + 1)}>
              {l.next}
            </button>
          ) : (
            <button type="button" className="ds-btn ds-btn-primary" onClick={onDone}>
              {l.done}
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}
