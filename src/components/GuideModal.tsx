import { useId } from 'react';
import { X, Play, Shield, MousePointer2, Swords } from 'lucide-react';
import ModalDialog from './ModalDialog';
import guideTerminalUrl from '../assets/guide-terminal.svg?url';

interface GuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: 'it' | 'en';
}

export default function GuideModal({ isOpen, onClose, language }: GuideModalProps) {
  const content = {
    en: {
      title: 'How to use the Lab',
      steps: [
        {
          icon: MousePointer2,
          title: 'Explore Layers',
          desc: 'Click the OSI layers on the left to see theory, protocols, and vulnerabilities on the right.'
        },
        {
          icon: Play,
          title: 'Simulate Traffic',
          desc: 'Choose a supported protocol and start. Observe real headers plus the conceptual functions of the upper OSI layers.'
        },
        {
          icon: Swords,
          title: 'Attack & Defense Lab',
          desc: 'Pick any attack to see its kill chain step by step, then turn on the Defense to watch exactly where and how it is neutralized.'
        },
        {
          icon: Shield,
          title: 'Cybersecurity Test',
          desc: 'Inject attacks like MitM or Spoofing. Toggle Defense to see how mitigation works in real-time.'
        }
      ],
      close: 'Got it!',
      closeLabel: 'Close the guide'
    },
    it: {
      title: 'Come usare il Laboratorio',
      steps: [
        {
          icon: MousePointer2,
          title: 'Esplora i Livelli',
          desc: 'Clicca i livelli OSI a sinistra per vedere teoria, protocolli e vulnerabilità sulla destra.'
        },
        {
          icon: Play,
          title: 'Simula il traffico',
          desc: 'Scegli un protocollo supportato e avvia. Osserva gli header reali e le funzioni concettuali dei livelli OSI superiori.'
        },
        {
          icon: Swords,
          title: 'Lab Attacco & Difesa',
          desc: 'Scegli un attacco per vederne la sequenza passo dopo passo, poi attiva la Difesa per vedere dove e come viene neutralizzato.'
        },
        {
          icon: Shield,
          title: 'Test Cybersecurity',
          desc: 'Inietta attacchi come MitM o Spoofing. Attiva la Difesa per vedere la mitigazione in tempo reale.'
        }
      ],
      close: 'Ho capito!',
      closeLabel: 'Chiudi la guida'
    }
  }[language];
  const titleId = useId();
  const descriptionId = useId();

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      labelledBy={titleId}
      describedBy={descriptionId}
      overlayClassName="fixed inset-0 z-[100] flex items-center justify-center p-4"
      backdropClassName="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
      panelClassName="relative bg-white border border-slate-100 rounded-xl md:rounded-2xl p-6 md:p-10 max-w-2xl w-full shadow-lg overflow-y-auto max-h-[85vh] m-auto"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label={content.closeLabel}
        className="ds-btn ds-btn-ghost ds-btn--icon ds-btn--sm absolute top-4 right-4 z-20"
      >
        <X aria-hidden="true" className="w-5 h-5 md:w-6 md:h-6" />
      </button>

      {/* Cyberpunk Repository Banner */}
      <div className="relative mb-6 flex min-h-44 w-full items-end overflow-hidden rounded-lg border border-slate-100 md:min-h-52">
        <img
          src={guideTerminalUrl}
          alt=""
          className="absolute inset-0 h-full w-full object-cover brightness-[0.75] contrast-[1.15]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/60 to-transparent" />
        <div className="relative min-w-0 p-5 pt-16 md:p-6">
          <span
            aria-hidden="true"
            className="mb-1 block break-words text-xs font-semibold uppercase tracking-[0.12em] text-[#7dd3fc]"
          >
            OSI_CYBER_LAB // SECURITY_REPOSITORY_MANUAL_v2.5
          </span>
          <h2
            id={titleId}
            className="break-words text-lg font-semibold uppercase tracking-tight text-[#ffffff] md:text-2xl"
          >
            {language === 'en' ? 'Laboratory Directory & Guide' : 'Manuale & Repository di Rete'}
          </h2>
          <p id={descriptionId} className="mt-1 text-sm text-[#e2e8f0] md:text-sm">
            {content.title}
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:gap-8 mt-6">
        {content.steps.map((step, i) => (
          <div key={i} className="flex gap-4 md:gap-6 group">
            <div className="w-10 h-10 md:w-14 md:h-14 rounded-xl md:rounded-lg bg-slate-50 flex items-center justify-center shrink-0 border border-slate-100 group-hover:border-emerald-200 group-hover:bg-emerald-50 transition-colors">
              <step.icon aria-hidden="true" className="w-5 h-5 md:w-7 md:h-7 text-emerald-600" />
            </div>
            <div className="pt-0.5 md:pt-1">
              <h3 className="font-semibold text-slate-900 text-sm md:text-base uppercase mb-0.5 md:mb-1">
                {step.title}
              </h3>
              <p className="text-slate-500 text-sm md:text-base leading-relaxed">{step.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <button type="button" onClick={onClose} className="ds-btn ds-btn-primary w-full mt-8">
        {content.close}
      </button>
    </ModalDialog>
  );
}
