import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { useStore } from '../store';
import { uiMessages } from '../i18n';
import { navGroupOf } from '../lib/navigation';
import { PRIMARY } from '../lib/primaryNav';
import { useShallow } from 'zustand/react/shallow';
import { NAV_GROUPS } from '../lib/navigation';
import { LAB_CATEGORIES } from '../content/viewRegistry';
import { RAIL_VIEWS } from '../lib/primaryNav';
import ViewLink from './ViewLink';

/** The area-grouped list of labs, shared by the desktop dropdown and the mobile drawer. */
export function LabsList({ onNavigate }: { onNavigate?: () => void }) {
  const { language, activeView } = useStore(
    useShallow((state) => ({ language: state.language, activeView: state.activeView }))
  );
  const labsGroup = NAV_GROUPS.find((group) => group.id === 'labs');
  if (!labsGroup) return null;
  return (
    <div className="space-y-2">
      {LAB_CATEGORIES.map((category) => {
        const entries = labsGroup.entries.filter(
          (entry) => entry.category === category.id && !RAIL_VIEWS.has(entry.view)
        );
        if (entries.length === 0) return null;
        return (
          <div key={category.id}>
            <p className="eyebrow px-1 pb-1">{language === 'it' ? category.it : category.en}</p>
            <ul className="space-y-1">
              {entries.map((entry) => {
                const Icon = entry.icon;
                const isActive = activeView === entry.view;
                return (
                  <li key={entry.view}>
                    <ViewLink
                      view={entry.view}
                      onClick={onNavigate}
                      aria-current={isActive ? 'page' : undefined}
                      className="ds-drawer-link"
                    >
                      <Icon aria-hidden="true" />
                      <span className="min-w-0">{entry[language]}</span>
                    </ViewLink>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

/** The app mark: a stack of OSI layers (the shared brand tile supplies the background). */
export function BrandMark({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false" className={`shrink-0 ${className}`}>
      <rect x="4" y="6" width="24" height="5.6" rx="2.8" fill="#a5f3fc" />
      <rect x="4" y="13.2" width="24" height="5.6" rx="2.8" fill="#ffffff" />
      <rect x="4" y="20.4" width="24" height="5.6" rx="2.8" fill="#ffffff" opacity="0.72" />
    </svg>
  );
}

export function DrawerNav({ onNavigate }: { onNavigate: () => void }) {
  const { language, activeView } = useStore(
    useShallow((state) => ({ language: state.language, activeView: state.activeView }))
  );
  const t = uiMessages(language).navigation;

  const activeGroup = navGroupOf(activeView);
  const labsHoldsActive = activeGroup?.id === 'labs' && !RAIL_VIEWS.has(activeView);

  const [labsOpen, setLabsOpen] = useState(labsHoldsActive);
  const [lastView, setLastView] = useState(activeView);
  if (lastView !== activeView) {
    setLastView(activeView);
    if (labsHoldsActive) setLabsOpen(true);
  }

  return (
    <nav aria-label={t.primary} className="ds-drawer-nav min-h-0 flex-1 overflow-y-auto">
      {PRIMARY.map((item) => {
        const Icon = item.icon;
        if (item.view) {
          const isActive = activeView === item.view || (item.view === 'practice' && labsHoldsActive);
          return (
            <ViewLink
              key={item.view}
              view={item.view}
              onClick={onNavigate}
              aria-current={isActive ? 'page' : undefined}
              className="ds-drawer-link"
            >
              <Icon aria-hidden="true" />
              <span className="min-w-0">{item[language]}</span>
            </ViewLink>
          );
        }
        return (
          <div key="labs" className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => setLabsOpen((open) => !open)}
              aria-expanded={labsOpen}
              aria-label={item[language]}
              className="ds-drawer-link"
            >
              <Icon aria-hidden="true" />
              <span className="min-w-0 flex-1 text-left">{item[language]}</span>
              <ChevronRight
                className={`!h-4 !w-4 transition-transform ${labsOpen ? 'rotate-90' : ''}`}
                aria-hidden="true"
              />
            </button>
            {labsOpen ? (
              <div className="ml-3 border-l border-stroke pb-1 pl-3">
                <LabsList onNavigate={onNavigate} />
              </div>
            ) : null}
          </div>
        );
      })}
    </nav>
  );
}
