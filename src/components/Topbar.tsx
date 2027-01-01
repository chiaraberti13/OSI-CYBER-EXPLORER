import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { searchNav, navGroupOf } from '../lib/navigation';
import { useStore } from '../store';
import { useShallow } from 'zustand/react/shallow';
import ViewLink from './ViewLink';
import { viewHash } from '../lib/viewRouting';
import { formatSearchResultCount, uiMessages } from '../i18n';
import { PRIMARY, RAIL_VIEWS } from '../lib/primaryNav';
import { AppHeader, ICONS, Icon } from '../ds';
import { DrawerNav, LabsList } from './primaryNav';

/**
 * The fixed top bar. It is the app's primary chrome: the brand, the primary navigation
 * (inline on desktop, a drawer via the menu button on mobile) and the global utilities —
 * quick search (Ctrl/Cmd+K), copy-link, the language toggle and the guide. Keeping the
 * menu here, as a handful of horizontal items plus a Laboratori dropdown, avoids both the
 * scrolling tab strip of the old layout and a second vertical menu beside a view's own
 * in-page navigation (e.g. the manual's chapter tree).
 */
export default function Topbar({ onHelp }: { onHelp?: () => void }) {
  const { language, activeView, setActiveView, setIsGuideOpen, setLanguage } = useStore(
    useShallow((state) => ({
      language: state.language,
      activeView: state.activeView,
      setActiveView: state.setActiveView,
      setIsGuideOpen: state.setIsGuideOpen,
      setLanguage: state.setLanguage
    }))
  );
  const labels = uiMessages(language).navigation;
  const header = uiMessages(language).header;

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [labsOpen, setLabsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlighted, setHighlighted] = useState(0);
  const [linkCopied, setLinkCopied] = useState(false);

  const navRef = useRef<HTMLDivElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const results = useMemo(() => searchNav(query, language), [query, language]);
  const activeGroup = navGroupOf(activeView);
  const labsHoldsActive = activeGroup?.id === 'labs' && !RAIL_VIEWS.has(activeView);

  // UX-03: an editable combobox owns a listbox popup. Each option needs a stable id so
  // `aria-activedescendant` can point at the highlighted one while focus stays in the field.
  const SEARCH_LISTBOX_ID = 'nav-search-results';
  const LABS_MENU_ID = 'primary-labs-menu';
  const optionId = (view: string) => `nav-search-option-${view}`;
  const activeOptionId = results.length > 0 ? optionId(results[highlighted]?.entry.view) : undefined;
  const resultAnnouncement =
    results.length === 0 ? labels.noResults : formatSearchResultCount(language, results.length);

  // Reaching a destination closes the chrome (adjusted during render, not in an effect).
  const [lastView, setLastView] = useState(activeView);
  if (lastView !== activeView) {
    setLastView(activeView);
    setIsSearchOpen(false);
    setLabsOpen(false);
    setQuery('');
  }

  // Ctrl/Cmd+K toggles the quick search; Escape closes whatever is open.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setLabsOpen(false);
        setIsSearchOpen((current) => !current);
        return;
      }
      if (event.key === 'Escape') {
        setIsSearchOpen(false);
        setLabsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // A click outside the panels (and their triggers) dismisses them.
  useEffect(() => {
    if (!isSearchOpen && !labsOpen) return;
    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;
      if (!navRef.current?.contains(target) && !actionsRef.current?.contains(target)) {
        setIsSearchOpen(false);
        setLabsOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
    };
  }, [isSearchOpen, labsOpen]);

  useEffect(() => {
    if (isSearchOpen) searchInputRef.current?.focus();
  }, [isSearchOpen]);

  useEffect(
    () => () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    },
    []
  );

  // UX-06: copy a shareable link to the current view. Clipboard access can be denied
  // (insecure context, permissions); failing quietly keeps the control harmless.
  const copyCurrentLink = async () => {
    const { origin, pathname, search } = window.location;
    const url = `${origin}${pathname}${search}${viewHash(activeView)}`;
    try {
      await navigator.clipboard?.writeText(url);
      setLinkCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      // Clipboard unavailable: leave the affordance unchanged rather than erroring.
    }
  };

  const onSearchKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (results.length === 0) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setHighlighted((index) => (index + 1) % results.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setHighlighted((index) => (index - 1 + results.length) % results.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      setActiveView(results[highlighted].entry.view);
    }
  };

  const navItemClass = (active: boolean) => `ds-tab${active ? ' ds-tab--active' : ''}`;

  const desktopNav = (
    <div ref={navRef} className="relative">
      <nav aria-label={labels.primary} className="ds-tabs flex-nowrap items-center">
        {PRIMARY.map((item) => {
          const short = language === 'it' ? item.shortIt : item.shortEn;
          if (item.view) {
            const isActive = activeView === item.view || (item.view === 'practice' && labsHoldsActive);
            return (
              <ViewLink
                key={item.view}
                view={item.view}
                aria-current={isActive ? 'page' : undefined}
                aria-label={item[language]}
                className={navItemClass(isActive)}
              >
                <item.icon aria-hidden="true" />
                {short}
              </ViewLink>
            );
          }
          return (
            <button
              key="labs"
              type="button"
              onClick={() => {
                setIsSearchOpen(false);
                setLabsOpen((open) => !open);
              }}
              aria-expanded={labsOpen}
              aria-haspopup="true"
              aria-controls={LABS_MENU_ID}
              aria-current={labsHoldsActive ? 'true' : undefined}
              aria-label={item[language]}
              className={navItemClass(labsHoldsActive || labsOpen)}
            >
              <item.icon aria-hidden="true" />
              {short}
              <Icon icon={ICONS.expand} size="sm" className={labsOpen ? 'rotate-180' : ''} />
            </button>
          );
        })}
      </nav>
      {labsOpen ? (
        <div
          id={LABS_MENU_ID}
          className="nav-panel-enter ds-menu absolute left-0 top-full z-50 mt-2 max-h-[70vh] w-72 overflow-y-auto"
        >
          <LabsList onNavigate={() => setLabsOpen(false)} />
        </div>
      ) : null}
    </div>
  );

  const openSearch = () => {
    setLabsOpen(false);
    setIsSearchOpen((open) => !open);
  };

  const actions = (
    <div ref={actionsRef} className="contents">
      <button
        type="button"
        onClick={openSearch}
        aria-expanded={isSearchOpen}
        aria-label={labels.search}
        className="ds-btn max-sm:hidden"
      >
        <Icon icon={ICONS.search} />
        {/* Icon-only at every width: the header column is capped, and letting the label
            (and the Guida label) reappear at 2xl overflowed it into the hamburger. */}
        <span className="hidden">{labels.search}</span>
        <kbd className="ds-kbd hidden">⌘K</kbd>
      </button>

      {/* Copy-link is a desktop convenience; hidden on the phone to keep the bar within 320 px. */}
      <button
        type="button"
        onClick={copyCurrentLink}
        aria-label={labels.copyLink}
        title={labels.copyLink}
        className="ds-btn ds-btn--icon max-sm:hidden osi-copylink"
      >
        <Icon icon={linkCopied ? ICONS.check : ICONS.link} />
      </button>

      {onHelp ? (
        <button
          type="button"
          onClick={onHelp}
          aria-label={language === 'it' ? 'Aiuto' : 'Help'}
          title={language === 'it' ? 'Aiuto' : 'Help'}
          className="ds-btn max-sm:hidden"
        >
          <Icon icon={ICONS.help} />
          <span className="ds-btn-label">{language === 'it' ? 'Aiuto' : 'Help'}</span>
        </button>
      ) : null}

      <button
        type="button"
        onClick={() => setIsGuideOpen(true)}
        aria-haspopup="dialog"
        aria-label={header.openGuide}
        title={header.guide}
        className="ds-btn max-sm:hidden"
      >
        <Icon icon={ICONS.guide} />
        <span className="ds-btn-label hidden">{header.guide}</span>
      </button>

      {/* Off-screen live region: confirms the copy without moving focus. */}
      <span className="sr-only" role="status" aria-live="polite">
        {linkCopied ? labels.linkCopied : ''}
      </span>

      {isSearchOpen ? (
        <div
          role="dialog"
          aria-modal="false"
          aria-label={labels.search}
          className="nav-panel-enter ds-menu absolute inset-x-4 top-full z-50 mt-2 !p-0 sm:inset-x-6 sm:left-auto sm:right-6 sm:w-[28rem]"
        >
          <div className="flex min-h-[var(--ds-control-min)] items-center gap-2 border-b border-stroke px-3">
            <Icon icon={ICONS.search} size="sm" className="text-slate-500" />
            <input
              ref={searchInputRef}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setHighlighted(0);
              }}
              onKeyDown={onSearchKeyDown}
              placeholder={labels.searchHint}
              aria-label={labels.search}
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={results.length > 0}
              aria-controls={results.length > 0 ? SEARCH_LISTBOX_ID : undefined}
              aria-activedescendant={activeOptionId}
              spellCheck={false}
              className="min-h-[var(--ds-control-min)] min-w-0 flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-500"
            />
            <button
              type="button"
              onClick={() => setIsSearchOpen(false)}
              aria-label={labels.close}
              className="ds-btn ds-btn--icon ds-btn-ghost"
            >
              <Icon icon={ICONS.close} size="sm" />
            </button>
          </div>

          <span className="sr-only" role="status" aria-live="polite">
            {resultAnnouncement}
          </span>

          {results.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-slate-600">{labels.noResults}</p>
          ) : (
            <ul
              id={SEARCH_LISTBOX_ID}
              role="listbox"
              aria-label={labels.results}
              className="custom-scrollbar max-h-[60vh] overflow-y-auto p-1.5"
            >
              {results.map((item, index) => {
                const EntryIcon = item.entry.icon;
                const isHighlighted = index === highlighted;
                return (
                  <li key={item.entry.view} role="presentation">
                    <ViewLink
                      view={item.entry.view}
                      role="option"
                      id={optionId(item.entry.view)}
                      aria-selected={isHighlighted}
                      onClick={() => setIsSearchOpen(false)}
                      onMouseEnter={() => setHighlighted(index)}
                      aria-current={activeView === item.entry.view ? 'page' : undefined}
                      className={`flex min-h-[var(--ds-control-min)] w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors ${
                        isHighlighted ? 'bg-slate-100' : ''
                      }`}
                    >
                      <EntryIcon className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                      <span className="min-w-0 flex-1">
                        <span className="block min-w-0 break-words text-sm font-medium text-slate-800">
                          {item.entry[language]}
                        </span>
                        <span className="block min-w-0 break-words text-xs text-slate-600">
                          {language === 'it' ? item.entry.hintIt : item.entry.hintEn}
                        </span>
                      </span>
                      <span className="eyebrow shrink-0">
                        {language === 'it' ? item.group.itShort : item.group.enShort}
                      </span>
                    </ViewLink>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );

  return (
    <AppHeader
      lang={language}
      onLangChange={setLanguage}
      brand={{
        mark: (
          <svg viewBox="0 0 512 512" aria-hidden="true" focusable="false">
            <path
              d="M232.5 5.2c14.9-6.9 32.1-6.9 47 0l218.6 101c8.5 3.9 13.9 12.4 13.9 21.8s-5.4 17.9-13.9 21.8l-218.6 101c-14.9 6.9-32.1 6.9-47 0L13.9 149.8C5.4 145.8 0 137.3 0 128s5.4-17.9 13.9-21.8L232.5 5.2zM48.1 218.4l164.3 75.9c27.7 12.8 59.6 12.8 87.3 0l164.3-75.9 34.1 15.8c8.5 3.9 13.9 12.4 13.9 21.8s-5.4 17.9-13.9 21.8l-218.6 101c-14.9 6.9-32.1 6.9-47 0L13.9 277.8C5.4 273.8 0 265.3 0 256s5.4-17.9 13.9-21.8l34.1-15.8zM13.9 362.2l34.1-15.8 164.3 75.9c27.7 12.8 59.6 12.8 87.3 0l164.3-75.9 34.1 15.8c8.5 3.9 13.9 12.4 13.9 21.8s-5.4 17.9-13.9 21.8l-218.6 101c-14.9 6.9-32.1 6.9-47 0L13.9 405.8C5.4 401.8 0 393.3 0 384s5.4-17.9 13.9-21.8z"
              fill="currentColor"
            />
          </svg>
        ),
        title: 'OSI Cyber Explorer',
        href: viewHash('curriculum'),
        ariaLabel: 'OSI Cyber Explorer'
      }}
      nav={desktopNav}
      navLabel={labels.primary}
      actions={actions}
      drawerContent={({ close }) => <DrawerNav onNavigate={close} />}
      drawerExtra={({ close }) => (
        <div className="ds-drawer-extra">
          <button
            type="button"
            className="ds-drawer-link"
            onClick={() => {
              close();
              setIsSearchOpen(true);
            }}
          >
            <Icon icon={ICONS.search} />
            {labels.search}
          </button>
          <button
            type="button"
            className="ds-drawer-link"
            aria-haspopup="dialog"
            onClick={() => {
              close();
              setIsGuideOpen(true);
            }}
          >
            <Icon icon={ICONS.guide} />
            {header.guide}
          </button>
          {onHelp ? (
            <button
              type="button"
              className="ds-drawer-link"
              onClick={() => {
                close();
                onHelp();
              }}
            >
              <Icon icon={ICONS.help} />
              {language === 'it' ? 'Aiuto' : 'Help'}
            </button>
          ) : null}
        </div>
      )}
      collapse="lg"
    />
  );
}
