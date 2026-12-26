/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-only
 */

import Topbar from './components/Topbar';
import { lazy, Suspense, useEffect, useState } from 'react';
import Onboarding from './components/Onboarding';
import ChunkErrorBoundary from './components/ChunkErrorBoundary';
import ManualViewSkeleton from './components/ManualViewSkeleton';
import LabManualLink from './components/LabManualLink';
import ViewLink from './components/ViewLink';
import { useStore } from './store';
import { useShallow } from 'zustand/react/shallow';
import { VIEW_REGISTRY } from './content/viewRegistry';
import { viewTitle } from './lib/viewRouting';
import { uiMessages } from './i18n';
import { ScrollDock } from './components/ScrollDock';

const GuideModal = lazy(() => import('./components/GuideModal'));

function ViewFallback({ language }: { language: 'it' | 'en' }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500" role="status">
      {uiMessages(language).app.loadingModule}
    </div>
  );
}

export default function App() {
  const { isGuideOpen, setIsGuideOpen, activeView, setActiveView, language } = useStore(
    useShallow((state) => ({
      isGuideOpen: state.isGuideOpen,
      setIsGuideOpen: state.setIsGuideOpen,
      activeView: state.activeView,
      setActiveView: state.setActiveView,
      language: state.language
    }))
  );

  // Each deep-linked lab has a bilingual title, including after history traversal.
  useEffect(() => {
    document.documentElement.lang = language;
    document.title = viewTitle(activeView, language);
  }, [activeView, language]);

  const [showOnboarding, setShowOnboarding] = useState(() => {
    try {
      return !localStorage.getItem('osi-onboarded');
    } catch {
      return false;
    }
  });
  const dismissOnboarding = () => {
    try {
      localStorage.setItem('osi-onboarded', '1');
    } catch {
      /* ignore */
    }
    setShowOnboarding(false);
  };

  const activeDefinition = VIEW_REGISTRY[activeView];
  const ActiveView = activeDefinition.component;
  const motionPreset = activeDefinition.motion ?? 'subtle';
  const copy = uiMessages(language).app;

  // A layout-matched skeleton for the tall manual chunk avoids the jump the generic
  // fallback caused (UX-27); other, lighter views keep the compact placeholder.
  const suspenseFallback =
    activeView === 'manual' ? <ManualViewSkeleton language={language} /> : <ViewFallback language={language} />;

  return (
    <div className="min-h-screen bg-canvas text-slate-700 selection:bg-indigo-500/10">
      {/*
        UX-02: the skip link is the first focusable element, so the first Tab offers
        to jump past the top bar. It targets the main landmark by id, but must not
        mutate the router hash (`#/<view>`): writing `#main-content` to location.hash
        would fire the hashchange handler, resolve to an unknown route and canonicalise
        the user back to the OSI view. So it keeps the href for link semantics and no-JS
        crawlers, prevents the default jump, and moves focus to the main landmark
        programmatically instead.
      */}
      <a
        href="#main-content"
        className="skip-link"
        onClick={(event) => {
          event.preventDefault();
          const main = document.getElementById('main-content');
          if (main) {
            main.focus();
            // scrollIntoView is unavailable in some non-browser test DOMs.
            main.scrollIntoView?.();
          }
        }}
      >
        {copy.skipToContent}
      </a>

      {/* IA-13: a single fixed top bar carries the primary navigation (inline on desktop,
          a drawer on mobile) and the global utilities. The content below takes the full
          width — no persistent vertical menu competes with a view's own navigation. */}
      <Topbar onHelp={() => setShowOnboarding(true)} />

      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-7xl p-4 md:p-6">
        {/*
          EDU-STRUCT-05: a lab defers its theory to the manual. Rendered from the registry
          view id (not per lab) so every lab a chapter cites carries the same back-link to
          its chapter, and views with no chapter (manual, curriculum, extension labs) render
          nothing. It sits outside the lazy boundary so the theory link survives a chunk error.
        */}
        <div className="mb-4 empty:hidden">
          {activeDefinition.group === 'labs' && activeView !== 'glossary' && (
            <ViewLink view="practice" className="ds-btn mb-3">
              {language === 'it' ? 'Tutti i laboratori' : 'All labs'}
            </ViewLink>
          )}
          <LabManualLink lab={activeView} />
        </div>
        {/*
          ENG-09: a lazy chunk that fails to download throws during render. The boundary
          wraps Suspense so it catches that rejection (and any render error in the view)
          and shows a recoverable panel instead of a blank page. `resetKeys={[activeView]}`
          clears the error when the user navigates elsewhere; the safe return sends them
          back to the always-available OSI overview without a reload.
        */}
        <ChunkErrorBoundary
          language={language}
          resetKeys={[activeView]}
          safeReturn={{
            label: copy.backToOsi,
            onAction: () => setActiveView('osi')
          }}
        >
          <Suspense fallback={suspenseFallback}>
            {/* Registry-driven, CSS-only transition keeps Motion off the initial shell. */}
            <div key={activeView} className="app-view-enter" data-motion-preset={motionPreset}>
              {activeDefinition.inline ? <ActiveView inline={true} /> : <ActiveView />}
            </div>
          </Suspense>
        </ChunkErrorBoundary>
      </main>

      {/* Footer */}
      <footer className="eco-footer">
        <p className="eco-footer-note">
          {language === 'it'
            ? 'Strumento didattico · Dati sintetici · Nessuna azione reale o di rete · I progressi restano in questo browser · Non è una certificazione.'
            : 'Educational tool · Synthetic data · No real or network actions · Progress stays in this browser · Not a certification.'}
        </p>
        <div className="eco-footer-meta">
          <span>
            {language === 'it' ? 'Costruito da Chiara Berti © 2026' : 'Built by Chiara Berti © 2026'} ·{' '}
            <a href="https://github.com/chiaraberti13/OSI-CYBER-EXPLORER" target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </span>
          <span>
            <a
              href="https://github.com/chiaraberti13/OSI-CYBER-EXPLORER/blob/main/PRIVACY.md"
              target="_blank"
              rel="noopener noreferrer"
            >
              Privacy
            </a>{' '}
            · {language === 'it' ? 'Progressi salvati nel browser' : 'Progress stays in this browser'}
          </span>
        </div>
      </footer>

      {/* Global Modals */}
      {isGuideOpen ? (
        <ChunkErrorBoundary language={language}>
          <Suspense fallback={null}>
            <GuideModal isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} language={language} />
          </Suspense>
        </ChunkErrorBoundary>
      ) : null}
      <ScrollDock language={language} />
      {showOnboarding && <Onboarding language={language} onDone={dismissOnboarding} />}
    </div>
  );
}
