/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-only
 */

import { useEffect, useId, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CircleCheck,
  Crosshair,
  ExternalLink,
  FlaskConical,
  History,
  ListChecks,
  RotateCcw,
  Route,
  Scale,
  Target
} from 'lucide-react';
import { chapterIcon } from '../content/chapterIcons';
import { useStore } from '../store';
import { uiMessages } from '../i18n';
import {
  ccnaDomainForChapter,
  certificationTrackForChapter,
  chapterCompletion,
  chaptersByCertificationTrack,
  chaptersForCertificationTrack,
  findChapter,
  manualStats,
  nextChapterToStudy,
  orderedChapters,
  overallTopicCompletion,
  topicCompletion
} from '../lib/studyManual';
import { MANUAL_CERTIFICATION_TRACKS } from '../content/studyManual';
import type { GuidedLab, ManualCert, ManualCertificationTrack, ManualDifficulty } from '../content/studyManual';
import { securityReferenceUrl } from '../content/securityReferences';
import { manualTopicHash } from '../lib/viewRouting';
import { preferredScrollBehavior } from '../lib/motion';
import ViewLink from './ViewLink';
import ManualConceptDiagram from './ManualConceptDiagram';

/**
 * VIS-10 — a coherent, non-textual sign for a chapter's certification route. The icon
 * shape distinguishes the three routes (not colour alone, WCAG 1.4.1); the colour reuses
 * the manual's AA-verified palettes (indigo for CCNA, amber for the Security+/advanced
 * extension) plus a rose accent added for eJPT, each remapped for the dark theme in
 * index.css. The route name is always exposed as text (an sr-only label in the tree, the
 * visible alignment copy in the header), so the mark is never colour- or icon-only.
 */
const TRACK_ICON: Record<ManualCertificationTrack, typeof Route> = {
  ccna: Route,
  ejpt: Crosshair
};
const TRACK_ICON_CLASS: Record<ManualCertificationTrack, string> = {
  ccna: 'text-indigo-700',
  ejpt: 'text-rose-700'
};

function TrackMark({
  track,
  srLabel,
  className
}: {
  track: ManualCertificationTrack;
  srLabel?: string;
  className?: string;
}) {
  const Icon = TRACK_ICON[track];
  return (
    <>
      <Icon
        data-track={track}
        className={`shrink-0 ${className ?? 'h-3.5 w-3.5'} ${TRACK_ICON_CLASS[track]}`}
        aria-hidden="true"
      />
      {srLabel ? <span className="sr-only">{srLabel}</span> : null}
    </>
  );
}

/**
 * UX-32 — a certification-route filter for the chapter index. A group of toggle buttons
 * (All / CCNA / eJPT / extension) with `aria-pressed`, each carrying the route icon in
 * the current text colour (so it stays legible on both the selected and idle surfaces)
 * and the route name as text. It reports the choice up; it never navigates.
 */
function TrackFilter({
  value,
  onChange,
  groupLabel,
  allLabel,
  trackLabels
}: {
  value: ManualCertificationTrack | 'all';
  onChange: (next: ManualCertificationTrack | 'all') => void;
  groupLabel: string;
  allLabel: string;
  trackLabels: Record<ManualCertificationTrack, string>;
}) {
  const options: { id: ManualCertificationTrack | 'all'; label: string; track?: ManualCertificationTrack }[] = [
    { id: 'all', label: allLabel },
    { id: 'ccna', label: trackLabels.ccna, track: 'ccna' },
    { id: 'ejpt', label: trackLabels.ejpt, track: 'ejpt' }
  ];
  return (
    <div role="group" aria-label={groupLabel} data-testid="manual-track-filter" className="eco-pills">
      {options.map((option) => {
        const selected = value === option.id;
        const Icon = option.track ? TRACK_ICON[option.track] : undefined;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.id)}
            className="ds-btn ds-btn--sm"
          >
            {Icon ? <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> : null}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export default function StudyManualView() {
  const language = useStore((state) => state.language);
  const completedChapterIds = useStore((state) => state.completedChapterIds);
  const toggleChapterCompleted = useStore((state) => state.toggleChapterCompleted);
  const completedTopicIds = useStore((state) => state.completedTopicIds);
  const toggleTopicCompleted = useStore((state) => state.toggleTopicCompleted);
  const resetChapterProgress = useStore((state) => state.resetChapterProgress);
  const t = uiMessages(language).manual;
  const chapters = orderedChapters();
  // UX-32 — a certification-route filter that narrows the chapter index (tree + mobile
  // selector) without changing routing: it is view state, never a navigation, so deep
  // links, Back/Forward and the open chapter are untouched. The linear previous/next
  // flow and overall progress stay over the full chapter set.
  const [manualQuery, setManualQuery] = useState('');
  const normalizeSearch = (str: string) =>
    str
      .toLocaleLowerCase()
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '');
  const searchResults = manualQuery.trim()
    ? chapters.flatMap((c) =>
        c.topics
          .filter((topic) =>
            normalizeSearch(
              [
                c.title[language],
                topic.title[language],
                ...topic.theory.map((p) => p[language]),
                ...topic.objectives.map((p) => p[language]),
                ...topic.prerequisites.map((p) => p[language]),
                topic.example?.[language] ?? '',
                ...topic.commonMistakes.map((p) => p[language]),
                ...(topic.guidedLabs ?? []).map((lab) => lab.title[language]),
                ...(topic.references ?? []).map((ref) => ref.id)
              ].join(' ')
            ).includes(normalizeSearch(manualQuery.trim()))
          )
          .map((topic) => ({ c, topic }))
      )
    : [];
  const [trackFilter, setTrackFilter] = useState<ManualCertificationTrack | 'all'>('all');
  // The index is grouped by the two study routes (Percorso CCNA, eJPT); the filter narrows
  // to one route. Grouping and filtering share the same binary model, so there is no third
  // "extension" bucket to reason about.
  const chapterGroups = chaptersByCertificationTrack().filter(
    (group) => trackFilter === 'all' || group.key === trackFilter
  );
  // The active chapter is addressable via the URL (`#/manual/<id>`, EDU-STRUCT-04): it
  // lives in the store so deep links, Back/Forward and in-page selection stay in sync.
  // A null id (the bare `#/manual` route) opens the first chapter.
  const activeChapterId = useStore((state) => state.activeChapterId);
  const setActiveChapter = useStore((state) => state.setActiveChapter);
  // The URL-addressed topic anchor (`#/manual/<id>/<topic>`, UX-29); null at chapter root.
  const urlTopicId = useStore((state) => state.activeTopicId);
  const setActiveTopic = useStore((state) => state.setActiveTopic);
  const chapter = (activeChapterId ? findChapter(activeChapterId) : undefined) ?? chapters[0];
  const stats = manualStats();
  const overallCompletion = chapterCompletion(chapters, completedChapterIds);
  // EDU-PROG — resume summary on the card index: topics studied across the whole manual,
  // the chapter to pick back up (first not completed), and whether any progress exists.
  const overallTopics = overallTopicCompletion(chapters, completedTopicIds);
  const resumeChapter = nextChapterToStudy(chapters, completedChapterIds);
  const hasAnyProgress = completedChapterIds.length > 0 || completedTopicIds.length > 0;
  // UX-33 — progress broken out per certification route (Percorso CCNA, eJPT) beside the
  // overall total, so a learner on a single objective sees that objective advance.
  const routeProgress = MANUAL_CERTIFICATION_TRACKS.map((route) => ({
    id: route.id,
    title: route.title,
    completion: chapterCompletion(chaptersForCertificationTrack(route.id), completedChapterIds)
  }));
  const headingId = useId();
  const chapterTitleId = useId();
  const chapterTitleRef = useRef<HTMLHeadingElement>(null);
  const chapterContextRef = useRef<HTMLDivElement>(null);
  const focusChapterTitleAfterChange = useRef(false);
  const mobileChapterSelectId = useId();
  const mobileTopicSelectId = useId();

  const difficultyLabel: Record<ManualDifficulty, string> = {
    intro: t.difficultyIntro,
    core: t.difficultyCore,
    advanced: t.difficultyAdvanced
  };
  const certLabel: Record<ManualCert, string> = {
    ccna: t.certCcna,
    securityplus: t.certSecurityPlus,
    both: t.certBoth,
    ejpt: t.certEjpt
  };
  // VIS-10 — short, stable route names for the track marks (sr-only labels, the header
  // chip) and the accessible-name prefix for a chapter row.
  const trackShort: Record<ManualCertificationTrack, string> = {
    ccna: t.trackCcnaShort,
    ejpt: t.trackEjptShort
  };
  const chapterTrack = certificationTrackForChapter(chapter);
  const chapterDomain = ccnaDomainForChapter(chapter);
  // The context line names where the chapter sits: its CCNA domain for a backbone chapter,
  // otherwise its certification source (Security+ or eJPT) — no separate "extension" label.
  const chapterAlignment =
    chapter.track === 'ccna' && chapterDomain
      ? `CCNA ${chapterDomain.number}.0 · ${chapterDomain.title[language]}`
      : certLabel[chapter.cert];
  const currentChapterCompleted = completedChapterIds.includes(chapter.id);
  // EDU-PROG — per-topic progress for the open chapter, so a learner can record each
  // argument as studied and see how much of the chapter remains without marking the
  // whole chapter complete at once.
  const chapterTopicCompletion = topicCompletion(chapter, completedTopicIds);

  // Linear study flow: the chapters immediately before and after the active one.
  const chapterIndex = chapters.findIndex((entry) => entry.id === chapter.id);
  const previousChapter = chapterIndex > 0 ? chapters[chapterIndex - 1] : undefined;
  const nextChapter = chapterIndex >= 0 && chapterIndex < chapters.length - 1 ? chapters[chapterIndex + 1] : undefined;

  // Scroll-spy for the "On this page" rail: highlight the topic currently in view.
  const [activeTopicId, setActiveTopicId] = useState<string | undefined>(chapter.topics[0]?.id);
  const pendingTopicScroll = useRef<string | undefined>(undefined);
  const pendingTopicScrollRelease = useRef<number | undefined>(undefined);
  // The topic the view last scrolled to for the URL anchor, so a deep link scrolls once
  // while an in-page jump (which already scrolled) does not scroll a second time (UX-29).
  const lastAnchoredTopic = useRef<string | undefined>(undefined);
  // Derive the highlighted topic so a stale id from a previous chapter falls back to the
  // first topic without a synchronous setState on chapter change.
  const activeTopic = chapter.topics.some((topic) => topic.id === activeTopicId)
    ? activeTopicId
    : chapter.topics[0]?.id;
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    // The sections are stacked and tall, so intersection order is unreliable. On any
    // intersection change, recompute the active topic as the last one whose top has
    // scrolled above the sticky-header line — a robust scroll-spy independent of height.
    const recompute = () => {
      const context = chapterContextRef.current;
      const contextHeight = context?.getBoundingClientRect().height ?? 0;
      const stickyTop = context ? Number.parseFloat(window.getComputedStyle(context).top) : Number.NaN;
      const headerOffset = contextHeight > 0 && Number.isFinite(stickyTop) ? stickyTop + contextHeight + 8 : 160;
      const pendingId = pendingTopicScroll.current;
      if (pendingId) {
        const pendingElement = document.getElementById(`topic-${pendingId}`);
        if (pendingElement && Math.abs(pendingElement.getBoundingClientRect().top - headerOffset) > 2) {
          setActiveTopicId(pendingId);
          return;
        }
        pendingTopicScroll.current = undefined;
        window.clearTimeout(pendingTopicScrollRelease.current);
      }
      let current = chapter.topics[0]?.id;
      for (const topic of chapter.topics) {
        const element = document.getElementById(`topic-${topic.id}`);
        if (element && element.getBoundingClientRect().top <= headerOffset) current = topic.id;
      }
      if (current) setActiveTopicId(current);
    };
    const observer = new IntersectionObserver(recompute, { threshold: [0, 1] });
    for (const topic of chapter.topics) {
      const element = document.getElementById(`topic-${topic.id}`);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [chapter.id, chapter.topics]);

  useEffect(
    () => () => {
      window.clearTimeout(pendingTopicScrollRelease.current);
    },
    []
  );

  useEffect(() => {
    if (!focusChapterTitleAfterChange.current) return;
    focusChapterTitleAfterChange.current = false;
    chapterTitleRef.current?.focus({ preventScroll: true });
  }, [chapter.id]);

  const scrollToTopic = (topicId: string) => {
    window.clearTimeout(pendingTopicScrollRelease.current);
    pendingTopicScroll.current = topicId;
    // IntersectionObserver can fire before a smooth scroll reaches its target.
    // Keep the selected location stable during that transition, then hand control
    // back to the scroll-spy for subsequent manual scrolling.
    pendingTopicScrollRelease.current = window.setTimeout(() => {
      pendingTopicScroll.current = undefined;
    }, 1200);
    setActiveTopicId(topicId);
    lastAnchoredTopic.current = topicId;
    try {
      document
        .getElementById(`topic-${topicId}`)
        ?.scrollIntoView({ behavior: preferredScrollBehavior(), block: 'start' });
    } catch {
      // scrollIntoView is a no-op or unimplemented in some environments (e.g. jsdom); ignore.
    }
  };

  const jumpToTopic = (topicId: string) => {
    scrollToTopic(topicId);
    // Reflect the topic in the URL so the argument has a shareable anchor (UX-29).
    setActiveTopic(topicId);
  };

  // A deep link (or Back/Forward) that carries a topic scrolls to it once the chapter is
  // rendered; an in-page jump already scrolled, so `lastAnchoredTopic` suppresses a repeat.
  // The scroll runs on the next frame so the state update stays out of the effect body.
  useEffect(() => {
    if (!urlTopicId || urlTopicId === lastAnchoredTopic.current) return;
    if (!chapter.topics.some((topic) => topic.id === urlTopicId)) return;
    const topicId = urlTopicId;
    lastAnchoredTopic.current = topicId;
    const frame = requestAnimationFrame(() => scrollToTopic(topicId));
    return () => cancelAnimationFrame(frame);
  }, [urlTopicId, chapter.id, chapter.topics]);

  const selectChapter = (id: string) => {
    if (id === chapter.id) return;
    window.clearTimeout(pendingTopicScrollRelease.current);
    pendingTopicScroll.current = undefined;
    focusChapterTitleAfterChange.current = true;
    // Update the URL-backed store; the router reflects it to `#/manual/<id>`.
    setActiveChapter(id);
    try {
      window.scrollTo({ top: 0, behavior: preferredScrollBehavior() });
    } catch {
      // window.scrollTo is unimplemented in some environments (e.g. jsdom); ignore.
    }
  };

  // A chapter card for the index grid (the chapter chooser that replaced the left tree):
  // a large, tappable card with a number/checkmark badge, title, summary and topic count.
  // It is a real link (deep-links to `#/manual/<id>`) so copy/open-in-new-tab work, and it
  // focuses the chapter title on arrival. The stable test id lets specs target chapters.
  const renderChapterCard = (entry: (typeof chapters)[number]) => {
    const isCompleted = completedChapterIds.includes(entry.id);
    const entryDomain = ccnaDomainForChapter(entry);
    // EDU-PROG — surface in-progress topic study on the card itself: a chapter the learner
    // started but has not finished shows its studied count, so the index mirrors the resume
    // summary. A completed chapter already shows "Completed", so the tally is redundant there.
    const entryTopics = topicCompletion(entry, completedTopicIds);
    const showTopicTally = !isCompleted && entryTopics.completed > 0;
    return (
      <li key={entry.id}>
        <ViewLink
          view="manual"
          chapterId={entry.id}
          data-testid="manual-chapter-link"
          onClick={() => {
            focusChapterTitleAfterChange.current = true;
          }}
          className="eco-manual-card h-full min-h-[var(--ds-control-min)]"
        >
          <div className="eco-cardhead">
            <span className="eco-tile">
              {(() => {
                const Icon = chapterIcon(entry.id);
                return <Icon aria-hidden="true" />;
              })()}
            </span>
            <div className="eco-pills justify-end">
              {isCompleted ? (
                <span
                  aria-hidden="true"
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white"
                >
                  <Check className="h-3.5 w-3.5" />
                </span>
              ) : null}
              {entryDomain ? (
                <span
                  className="eco-tag inline-flex items-center gap-1 tabular-nums"
                  title={`${t.examWeight}: ${entryDomain.weight}%`}
                  aria-label={`${t.examWeight}: ${entryDomain.weight}%`}
                >
                  <Scale className="h-3.5 w-3.5" aria-hidden="true" />
                  {entryDomain.weight}%
                </span>
              ) : null}
            </div>
          </div>
          <div className="min-w-0 flex-1 space-y-2">
            <h3>
              {entry.order}. {entry.title[language]}
            </h3>
            <p>{entry.summary[language]}</p>
          </div>
          <div className="eco-count flex flex-wrap items-center gap-1.5">
            <BookOpen aria-hidden="true" className="h-3.5 w-3.5" />
            {entry.topics.length} {t.topics}
            {showTopicTally ? (
              <span
                className="inline-flex items-center gap-1 text-emerald-600"
                data-testid={`card-topic-progress-${entry.id}`}
                aria-label={`${t.topicProgress}: ${entryTopics.completed}/${entryTopics.total}`}
              >
                <span aria-hidden="true">·</span>
                <Check aria-hidden="true" className="h-3 w-3" />
                {entryTopics.completed}/{entryTopics.total}
              </span>
            ) : null}
            {isCompleted ? <span className="text-emerald-600"> · {t.completedChapter}</span> : null}
          </div>
          <span className="eco-actions" aria-hidden="true">
            {language === 'it' ? 'Leggi capitolo' : 'Read chapter'}
            <ArrowRight />
          </span>
        </ViewLink>
      </li>
    );
  };

  const renderGuidedLab = (lab: GuidedLab) => (
    <div
      key={lab.id}
      data-manual-tile="guided-lab"
      className="mt-4 rounded-xl border border-indigo-100 bg-indigo-50/40 p-4"
    >
      <div className="flex flex-wrap items-center gap-2">
        <FlaskConical aria-hidden="true" className="h-4 w-4 text-indigo-600" />
        <span className="eyebrow text-indigo-700">{t.guidedLab}</span>
        <span className="rounded-full bg-white px-2 py-0.5 text-xs font-medium text-slate-500 border border-slate-200">
          {difficultyLabel[lab.difficulty]}
        </span>
      </div>
      <h4 className="mt-3 text-base font-semibold leading-6 text-slate-900">{lab.title[language]}</h4>

      <p className="manual-support-copy mt-2 text-slate-600">
        <span className="font-semibold text-slate-700">{t.scenario}: </span>
        {lab.scenario[language]}
      </p>
      <p className="manual-support-copy mt-2 text-slate-700">
        <span className="font-semibold">{t.task}: </span>
        {lab.task[language]}
      </p>

      <p className="mt-3 eyebrow">{t.steps}</p>
      <ol className="manual-support-copy mt-2 list-decimal space-y-1.5 pl-5 text-slate-600">
        {lab.steps.map((step, i) => (
          <li key={`${lab.id}-step-${i}`}>{step[language]}</li>
        ))}
      </ol>

      <p className="manual-support-copy mt-3 text-slate-700">
        <span className="font-semibold">{t.challenge}: </span>
        {lab.challenge[language]}
      </p>

      <details className="mt-3 rounded-lg border border-slate-200 bg-white p-3">
        <summary className="flex min-h-[var(--ds-control-min)] cursor-pointer items-center text-sm font-medium leading-6 text-indigo-700">
          {t.showSolution}
        </summary>
        <p className="mt-2 eyebrow">{t.solution}</p>
        <ol className="manual-support-copy mt-2 list-decimal space-y-1.5 pl-5 text-slate-600">
          {lab.solution.map((line, i) => (
            <li key={`${lab.id}-sol-${i}`}>{line[language]}</li>
          ))}
        </ol>
      </details>

      <div className="mt-3 flex items-start gap-1.5">
        <ListChecks aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
        <div>
          <span className="eyebrow">{t.selfCheck}</span>
          <ul className="manual-support-copy mt-2 list-disc space-y-1.5 pl-5 text-slate-600">
            {lab.selfCheck.map((check, i) => (
              <li key={`${lab.id}-check-${i}`}>{check[language]}</li>
            ))}
          </ul>
        </div>
      </div>

      <ViewLink
        view={lab.lab}
        data-manual-action="guided-exercise"
        className="mt-4 inline-flex min-h-[var(--ds-control-min)] items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2"
      >
        <FlaskConical aria-hidden="true" className="h-4 w-4 shrink-0" />
        {t.doGuidedExercise}
        <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
      </ViewLink>
    </div>
  );

  return (
    <div data-manual-root className={`mx-auto ${activeChapterId ? 'max-w-[96rem]' : 'eco-page eco-catalog-stack'}`}>
      <header className="ds-page-head osi-page-head">
        <p className="ds-eyebrow">OSI Cyber Explorer</p>
        <h1 id={headingId}>{t.heading}</h1>
        <p className="ds-lead">{t.intro}</p>
        {/* A single, compact meta row: the dataset counts, the overall progress and the
            per-route progress sit on one wrapping line instead of four stacked blocks, so
            the reading pane starts higher. Every text node and aria-label is unchanged
            (UX-33: each route keeps its icon + full accessible label). */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-500">
          <span className="font-medium text-slate-600">
            {stats.chapters} {t.chapters} · {stats.topics} {t.topics} · {stats.guidedLabs} {t.guidedLabs}
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span
            className="font-medium text-slate-600"
            aria-label={`${t.chapterProgress}: ${overallCompletion.completed}/${overallCompletion.total}`}
          >
            {t.chapterProgress}: {overallCompletion.completed}/{overallCompletion.total} ({overallCompletion.percent}%)
          </span>
          <ul aria-label={t.progressByRoute} className="flex flex-wrap items-center gap-x-3 gap-y-1">
            {routeProgress.map((route) => (
              <li
                key={route.id}
                className="inline-flex items-center gap-1.5"
                aria-label={`${route.title[language]} · ${t.chapterProgress}: ${route.completion.completed}/${route.completion.total} (${route.completion.percent}%)`}
              >
                <TrackMark track={route.id} className="h-3.5 w-3.5" />
                <span aria-hidden="true">
                  {route.title[language]} {route.completion.completed}/{route.completion.total}
                </span>
              </li>
            ))}
          </ul>
          {/* The reset control clears chapter and topic progress, so it appears whenever
              either exists — not only after a whole chapter is marked complete. */}
          {overallCompletion.completed > 0 || completedTopicIds.length > 0 ? (
            <button type="button" onClick={resetChapterProgress} className="ds-btn">
              <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
              {t.resetProgress}
            </button>
          ) : null}
          <span className="w-full text-xs text-slate-400">{t.progressStoredLocally}</span>
        </div>
      </header>

      {/* The stats band belongs to the index/landing; in the reader it is redundant
          chrome that pushes the chapter down, so it is dropped while a chapter is open. */}
      {activeChapterId ? null : (
        <div className="eco-stats">
          {(
            [
              [stats.chapters, t.chapters, BookOpen],
              [stats.topics, t.topics, ListChecks],
              [stats.guidedLabs, t.guidedLabs, FlaskConical],
              [overallCompletion.completed, t.chapterProgress, CircleCheck]
            ] as const
          ).map(([n, label, Icon]) => (
            <div className="eco-stat" key={label}>
              <div className="eco-stat-top">
                <strong>{n}</strong>
                <Icon className="eco-stat-icon" aria-hidden="true" />
              </div>
              <span>{label}</span>
            </div>
          ))}
        </div>
      )}
      {activeChapterId ? (
        <div className="min-w-0">
          {/* The reader is full width — no chapter tree. The card index (the default
              `#/manual` landing) is the chapter chooser, reached again from this link. */}
          <div className="mb-5">
            <ViewLink
              view="manual"
              className="inline-flex min-h-[var(--ds-control-min)] items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-indigo-700 transition-colors hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              {t.backToIndex}
            </ViewLink>
          </div>
          {/* Persistent context for long chapters. It deliberately uses plain text,
          not headings, so the document outline remains one h1 followed by the
          chapter h2 and topic h3 elements. 3.5rem equals the single fixed app top
          bar immediately above the content column (IA-13). */}
          <div
            ref={chapterContextRef}
            role="region"
            aria-label={t.chapterContext}
            data-testid="chapter-context"
            className="sticky top-14 z-30 -mx-4 mb-5 border-y border-slate-200/80 bg-canvas/95 px-4 py-2 shadow-sm backdrop-blur-md md:-mx-6 md:px-6 lg:mx-0 lg:rounded-lg lg:border"
          >
            <div className="hidden min-w-0 lg:flex lg:items-center lg:gap-2">
              <TrackMark track={chapterTrack} className="h-3.5 w-3.5" />
              <span className="shrink-0 text-xs font-semibold uppercase tracking-wider text-indigo-700">
                {chapterAlignment}
              </span>
              <span aria-hidden="true" className="text-slate-300">
                /
              </span>
              <span
                className="min-w-0 break-words text-sm font-semibold text-slate-800"
                title={chapter.title[language]}
              >
                {chapter.title[language]}
              </span>
            </div>

            <nav aria-label={t.mobileChapterNav} data-testid="mobile-manual-toolbar" className="space-y-2 lg:hidden">
              <div className="flex min-w-0 items-center gap-2">
                <label htmlFor={mobileChapterSelectId} className="sr-only">
                  {t.chapterSelector}
                </label>
                <select
                  id={mobileChapterSelectId}
                  value={chapter.id}
                  onChange={(event) => selectChapter(event.target.value)}
                  className="min-h-[var(--ds-control-min)] min-w-0 flex-1 min-w-0 break-words rounded-lg border border-slate-300 bg-white px-3 pr-8 text-sm font-semibold text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                >
                  {/* UX-32: when a filter hides the open chapter, keep a matching (hidden)
                    option so the controlled select stays valid and routing is preserved. */}
                  {chapterGroups.every((group) => group.chapters.every((entry) => entry.id !== chapter.id)) ? (
                    <option value={chapter.id} hidden>
                      {chapter.order}. {chapter.title[language]}
                    </option>
                  ) : null}
                  {chapterGroups.map((group) => {
                    const groupLabel = group.title[language];
                    const groupCompletion = chapterCompletion(group.chapters, completedChapterIds);
                    return (
                      <optgroup
                        key={`mobile-${group.key}`}
                        label={`${groupLabel} · ${groupCompletion.completed}/${groupCompletion.total}`}
                      >
                        {group.chapters.map((entry) => (
                          <option key={`mobile-${entry.id}`} value={entry.id}>
                            {completedChapterIds.includes(entry.id) ? '✓ ' : ''}
                            {entry.order}. {entry.title[language]}
                          </option>
                        ))}
                      </optgroup>
                    );
                  })}
                </select>
                <span
                  aria-label={`${t.chapterProgress}: ${overallCompletion.completed}/${overallCompletion.total} (${overallCompletion.percent}%)`}
                  className="inline-flex h-11 shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700"
                >
                  <CircleCheck aria-hidden="true" className="h-3.5 w-3.5 text-emerald-700" />
                  {overallCompletion.completed}/{overallCompletion.total}
                </span>
              </div>

              {chapter.topics.length > 1 ? (
                <div>
                  {/* UX-45c: the per-topic quick jump is a native select, not a
                    horizontally-scrolling chip strip. A dropdown needs no sideways
                    swipe (the strip was unreadable and hard to scroll on a phone), keeps
                    the sticky toolbar short, and stays one tap from every topic. */}
                  <label htmlFor={mobileTopicSelectId} className="sr-only">
                    {t.topicSelector}
                  </label>
                  <select
                    id={mobileTopicSelectId}
                    data-testid="mobile-topic-index"
                    value={activeTopic ?? ''}
                    onChange={(event) => jumpToTopic(event.target.value)}
                    className="min-h-[var(--ds-control-min)] w-full min-w-0 break-words rounded-lg border border-slate-300 bg-white px-3 pr-8 text-sm font-medium text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                  >
                    {/* Until a topic is anchored the field shows the table-of-contents label
                      as a disabled placeholder, so the control reads as "jump to a topic". */}
                    {activeTopic ? null : (
                      <option value="" disabled>
                        {t.tableOfContents}
                      </option>
                    )}
                    {chapter.topics.map((topic, i) => (
                      <option key={`mobile-topic-${topic.id}`} value={topic.id}>
                        {i + 1}. {topic.title[language]}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}
            </nav>
          </div>

          {/* The reader adapts to width (PROMPT-CLAUDE-MANUALI §2): from xl up a reading
          pane (capped at the reading measure) plus an always-visible "on this page" rail
          in the former empty right gutter; from 2xl up a third column is added on the LEFT
          — the general chapter index — so cross-chapter jumps stay one click away without
          leaving the reader. Below xl everything stacks (the sticky toolbar's chapter and
          per-topic selects cover navigation on phones). */}
          <div className="space-y-5 xl:grid xl:grid-cols-[minmax(0,var(--manual-column-measure))_minmax(14rem,1fr)] xl:items-start xl:gap-8 xl:space-y-0 2xl:grid-cols-[16rem_minmax(0,var(--manual-column-measure))_minmax(14rem,1fr)]">
            {/* General chapter index (left column, 2xl only). Hidden below 2xl, where the
            sticky toolbar's chapter select and the landing catalog already cover it. */}
            {/* Plain wrapper owns visibility + grid placement so Tailwind's `hidden`
            is not overridden by `.eco-controls { display: grid }`; the inner nav keeps
            the panel styling. Shown only from 2xl up. */}
            <div className="hidden 2xl:col-start-1 2xl:row-start-1 2xl:block 2xl:max-h-[calc(100vh-8rem)] 2xl:self-start 2xl:overflow-auto 2xl:sticky 2xl:top-28">
              <nav aria-label={t.chapterNav} className="eco-controls">
                <p className="flex items-center gap-1.5 eyebrow text-slate-400">
                  <Route aria-hidden="true" className="h-3.5 w-3.5" />
                  {t.chapterNav}
                </p>
                <div className="mt-2 space-y-3">
                  {chapterGroups.map((group) => (
                    <div key={`idx-${group.key}`}>
                      <p className="px-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        {group.title[language]}
                      </p>
                      <ol className="mt-1 space-y-0.5 border-l border-slate-200">
                        {group.chapters.map((entry) => {
                          const isCurrent = entry.id === chapter.id;
                          return (
                            <li key={`idx-${entry.id}`}>
                              <button
                                type="button"
                                onClick={() => selectChapter(entry.id)}
                                aria-current={isCurrent ? 'location' : undefined}
                                className="eco-manual-jump"
                              >
                                {completedChapterIds.includes(entry.id) ? '✓ ' : ''}
                                {entry.order}. {entry.title[language]}
                              </button>
                            </li>
                          );
                        })}
                      </ol>
                    </div>
                  ))}
                </div>
              </nav>
            </div>
            {/* Keep the desktop topic navigation before the article in DOM/focus order.
            Explicit grid coordinates retain the visual content-left/rail-right layout.
            Visibility + placement live on this plain wrapper (not on `.eco-controls`,
            whose `display:grid` would defeat `hidden`). */}
            {chapter.topics.length > 1 ? (
              <div className="hidden lg:block xl:col-start-2 xl:row-start-1 2xl:col-start-3 xl:sticky xl:top-28 xl:self-start xl:max-h-[calc(100vh-8rem)] xl:overflow-auto">
                <nav aria-label={t.onThisPage} className="eco-controls">
                  <p className="flex items-center gap-1.5 eyebrow text-slate-400">
                    <ListChecks aria-hidden="true" className="h-3.5 w-3.5" />
                    {t.onThisPage}
                  </p>
                  <ol className="mt-2 space-y-1 border-l border-slate-200">
                    {chapter.topics.map((topic, i) => {
                      const isActive = activeTopic === topic.id;
                      return (
                        <li key={`rail-${topic.id}`}>
                          <button
                            aria-pressed={isActive}
                            type="button"
                            onClick={() => jumpToTopic(topic.id)}
                            aria-current={isActive ? 'location' : undefined}
                            className="eco-manual-jump"
                          >
                            {i + 1}. {topic.title[language]}
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </nav>
              </div>
            ) : null}

            <article
              aria-labelledby={chapterTitleId}
              data-testid="manual-reading-column"
              className="manual-reading-column min-w-0 space-y-6 xl:col-start-1 xl:row-start-1 2xl:col-start-2"
            >
              {/* Chapter overview card: alignment, title, summary and an in-chapter table of contents. */}
              <div className="eco-manual-panel">
                <div className="flex flex-col items-start justify-between gap-4 sm:flex-row">
                  <div className="min-w-0">
                    <span className="flex items-center gap-1.5">
                      <TrackMark track={chapterTrack} className="h-3.5 w-3.5" />
                      <span className="eyebrow text-indigo-700">{chapterAlignment}</span>
                    </span>
                    <h2
                      ref={chapterTitleRef}
                      id={chapterTitleId}
                      tabIndex={-1}
                      className="mt-1 text-xl font-semibold text-slate-900"
                    >
                      {chapter.title[language]}
                    </h2>
                    {chapterIndex >= 0 ? (
                      <p className="mt-1 text-[12px] font-medium text-slate-400">
                        {language === 'it'
                          ? `Capitolo ${chapterIndex + 1} di ${chapters.length}`
                          : `Chapter ${chapterIndex + 1} of ${chapters.length}`}
                      </p>
                    ) : null}
                  </div>
                  {(() => {
                    return chapterDomain ? (
                      <span
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold tabular-nums text-slate-700"
                        title={`${t.examWeight}: ${chapterDomain.weight}%`}
                        aria-label={`${t.examWeight}: ${chapterDomain.weight}%`}
                      >
                        <Scale className="h-3.5 w-3.5" aria-hidden="true" />
                        {chapterDomain.weight}%
                      </span>
                    ) : chapterTrack === 'ejpt' ? (
                      // eJPT is a distinct route — a rose chip with the offensive crosshair.
                      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-800">
                        <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
                        {t.trackEjptShort}
                      </span>
                    ) : (
                      // A CCNA-route advanced chapter (no single exam domain): the route chip.
                      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-800">
                        <Route className="h-3.5 w-3.5" aria-hidden="true" />
                        {t.trackCcnaShort}
                      </span>
                    );
                  })()}
                </div>
                <p className="manual-reading-copy mt-3 text-slate-600">{chapter.summary[language]}</p>

                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                  <button
                    type="button"
                    aria-pressed={currentChapterCompleted}
                    onClick={() => toggleChapterCompleted(chapter.id)}
                    className="ds-btn ds-btn--sm"
                  >
                    <CircleCheck aria-hidden="true" className="h-4 w-4" />
                    {currentChapterCompleted ? t.markChapterIncomplete : t.markChapterComplete}
                  </button>
                  {/* EDU-PROG: topics-studied tally for this chapter, shown once the
                      learner marks a first topic so untouched chapters stay uncluttered. */}
                  {chapterTopicCompletion.completed > 0 ? (
                    <span
                      data-testid="chapter-topic-progress"
                      className="inline-flex items-center gap-1.5 text-[12px] font-medium text-slate-500"
                      aria-label={`${t.topicProgress}: ${chapterTopicCompletion.completed}/${chapterTopicCompletion.total}`}
                    >
                      <ListChecks aria-hidden="true" className="h-3.5 w-3.5 text-emerald-600" />
                      {t.topicProgress}: {chapterTopicCompletion.completed}/{chapterTopicCompletion.total}
                    </span>
                  ) : null}
                </div>
              </div>

              {/* One card per topic so each is a bounded, scannable chunk. */}
              {chapter.topics.map((topic, idx) => (
                <section
                  key={topic.id}
                  id={`topic-${topic.id}`}
                  aria-labelledby={`topic-h-${topic.id}`}
                  data-manual-topic={topic.id}
                  className="eco-manual-panel scroll-mt-[13.5rem] lg:scroll-mt-40"
                >
                  <div className="flex flex-col items-start gap-3 sm:flex-row sm:justify-between">
                    <h3 id={`topic-h-${topic.id}`} className="min-w-0 text-lg font-semibold leading-7 text-slate-900">
                      {idx + 1}. {topic.title[language]}
                    </h3>
                    {/* EDU-PROG: a formative "studied" toggle per topic — not a score or
                        exam answer, just the learner's own record of what they have worked
                        through. It feeds the chapter's topics-studied tally above. */}
                    {(() => {
                      const studied = completedTopicIds.includes(topic.id);
                      return (
                        <button
                          type="button"
                          data-testid={`topic-studied-${topic.id}`}
                          aria-pressed={studied}
                          aria-label={studied ? t.markTopicNotStudied : t.markTopicStudied}
                          onClick={() => toggleTopicCompleted(topic.id)}
                          className="ds-btn ds-btn--sm shrink-0"
                        >
                          <Check aria-hidden="true" className="h-3.5 w-3.5" />
                          {studied ? t.topicStudied : t.markTopicStudied}
                        </button>
                      );
                    })()}
                  </div>

                  <div
                    data-manual-tile="objectives"
                    className="mt-4 rounded-lg border border-indigo-100 bg-indigo-50/50 p-4"
                  >
                    <h4 className="flex items-center gap-1.5 eyebrow text-indigo-700">
                      <Target aria-hidden="true" className="h-3.5 w-3.5" />
                      {t.objectives}
                    </h4>
                    <ul className="manual-support-copy mt-2 list-disc space-y-1.5 pl-5 text-slate-700">
                      {topic.objectives.map((o, i) => (
                        <li key={`${topic.id}-obj-${i}`}>{o[language]}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-4">
                    <h4 className="eyebrow text-slate-400">{t.prerequisites}</h4>
                    <ul className="manual-support-copy mt-2 list-disc space-y-1.5 pl-5 text-slate-500">
                      {topic.prerequisites.map((p, i) => (
                        <li key={`${topic.id}-pre-${i}`}>{p[language]}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-5">
                    <h4 className="flex items-center gap-1.5 eyebrow text-slate-500">
                      <BookOpen aria-hidden="true" className="h-3.5 w-3.5" />
                      {t.explanation}
                    </h4>
                    <div data-manual-copy="theory" className="manual-reading-copy mt-2 space-y-4 text-slate-700">
                      {topic.theory.map((para, i) => (
                        <p key={`${topic.id}-th-${i}`}>{para[language]}</p>
                      ))}
                    </div>
                  </div>

                  {topic.diagram ? <ManualConceptDiagram id={topic.diagram} language={language} /> : null}

                  {topic.example ? (
                    <div
                      data-manual-tile="example"
                      className="mt-4 rounded-lg border border-emerald-100 bg-emerald-50/50 p-4"
                    >
                      <h4 className="flex items-center gap-1.5 eyebrow text-emerald-700">
                        <FlaskConical aria-hidden="true" className="h-3.5 w-3.5" />
                        {t.example}
                      </h4>
                      <p className="manual-support-copy mt-2 text-emerald-950">{topic.example[language]}</p>
                    </div>
                  ) : null}

                  <div
                    data-manual-tile="common-mistakes"
                    className="mt-4 rounded-lg border border-amber-100 bg-amber-50/50 p-4"
                  >
                    <h4 className="flex items-center gap-1.5 eyebrow text-amber-700">
                      <AlertTriangle aria-hidden="true" className="h-3.5 w-3.5" />
                      {t.commonMistakes}
                    </h4>
                    <ul className="manual-support-copy mt-2 list-disc space-y-1.5 pl-5 text-amber-950">
                      {topic.commonMistakes.map((m, i) => (
                        <li key={`${topic.id}-mis-${i}`}>{m[language]}</li>
                      ))}
                    </ul>
                  </div>

                  {topic.references && topic.references.length > 0 ? (
                    <p className="manual-support-copy mt-4 text-slate-500">
                      <span className="eyebrow">{t.references}: </span>
                      {topic.references.map((ref, i) => (
                        <span key={`${topic.id}-ref-${i}`}>
                          {i > 0 ? ', ' : ''}
                          <a
                            href={securityReferenceUrl(ref)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-0.5 text-indigo-600 hover:underline"
                          >
                            {ref.id}
                            <ExternalLink aria-hidden="true" className="h-3 w-3" />
                          </a>
                        </span>
                      ))}
                    </p>
                  ) : null}

                  {/* Practical path first: the guided exercise is the primary call to
                  action (solid, labelled «Fai l'esercizio guidato»), with the lighter
                  «Studia nel laboratorio» offered afterwards as optional free exploration. */}
                  {topic.guidedLabs?.map(renderGuidedLab)}

                  {topic.lab ? (
                    <ViewLink
                      view={topic.lab}
                      data-manual-action="study-lab"
                      className="mt-4 inline-flex min-h-[var(--ds-control-min)] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                    >
                      {t.studyInLab}
                      <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                    </ViewLink>
                  ) : null}
                </section>
              ))}

              {/* Linear study flow: move to the previous or next chapter. */}
              {previousChapter || nextChapter ? (
                <nav
                  aria-label={t.chapterStepNav}
                  className="flex flex-col gap-2 border-t border-slate-200/70 pt-4 sm:flex-row sm:justify-between"
                >
                  {previousChapter ? (
                    <button
                      type="button"
                      onClick={() => selectChapter(previousChapter.id)}
                      className="ds-btn text-left"
                    >
                      <ArrowLeft
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-slate-600"
                      />
                      <span>
                        <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                          {t.previousChapter}
                        </span>
                        <span className="font-medium">
                          {previousChapter.order}. {previousChapter.title[language]}
                        </span>
                      </span>
                    </button>
                  ) : (
                    <span className="hidden sm:block" />
                  )}
                  {nextChapter ? (
                    <button type="button" onClick={() => selectChapter(nextChapter.id)} className="ds-btn">
                      <span className="sm:text-right">
                        <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                          {t.nextChapter}
                        </span>
                        <span className="font-medium">
                          {nextChapter.order}. {nextChapter.title[language]}
                        </span>
                      </span>
                      <ArrowRight
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-slate-600"
                      />
                    </button>
                  ) : (
                    <span className="hidden sm:block" />
                  )}
                </nav>
              ) : null}
            </article>
          </div>
        </div>
      ) : (
        <div className="eco-catalog-stack">
          <section
            className="eco-controls"
            aria-label={language === 'it' ? 'Ricerca nel manuale' : 'Search the manual'}
          >
            <div className="eco-searchrow">
              <label htmlFor="manual-content-search">
                {language === 'it' ? 'Cerca nel manuale completo' : 'Search the complete manual'}
                <input
                  id="manual-content-search"
                  type="search"
                  value={manualQuery}
                  onChange={(event) => setManualQuery(event.target.value)}
                />
              </label>
              {manualQuery.trim() && (
                <button
                  className="ds-btn ds-btn--sm"
                  type="button"
                  onClick={() => {
                    setManualQuery('');
                    document.getElementById('manual-content-search')?.focus();
                  }}
                >
                  {language === 'it' ? 'Azzera filtri' : 'Reset filters'}
                </button>
              )}
            </div>
            {manualQuery.trim() && (
              <>
                <p className="eco-count" role="status">
                  {searchResults.length} {language === 'it' ? 'argomenti trovati' : 'topics found'}
                </p>
                <ul className="eco-manual-grid">
                  {searchResults.map(({ c, topic }) => (
                    <li key={c.id + topic.id}>
                      <a className="eco-manual-card h-full" href={manualTopicHash(c.id, topic.id)}>
                        <span className="eco-tile">
                          {(() => {
                            const Icon = chapterIcon(c.id);
                            return <Icon aria-hidden="true" />;
                          })()}
                        </span>
                        <h3>{topic.title[language]}</h3>
                        <p>{c.title[language]}</p>
                        <span className="eco-actions" aria-hidden="true">
                          {language === 'it' ? 'Leggi argomento' : 'Read topic'}
                          <ArrowRight />
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
          {chapters.length > 1 ? (
            <div>
              <TrackFilter
                value={trackFilter}
                onChange={setTrackFilter}
                groupLabel={t.trackFilterLabel}
                allLabel={t.trackFilterAll}
                trackLabels={trackShort}
              />
            </div>
          ) : null}
          {/* EDU-PROG resume summary: shown only once the learner has some progress, so a
              first-time visitor sees the plain chapter chooser. It aggregates chapters
              completed and topics studied and links straight back to the chapter to resume.
              It is a navigation aid over existing progress, not a score or exam simulation. */}
          {hasAnyProgress ? (
            <section data-testid="resume-summary" aria-label={t.resumeStudying} className="eco-controls">
              <h2 className="flex items-center gap-1.5 text-sm font-semibold text-indigo-800">
                <History aria-hidden="true" className="h-4 w-4" />
                {t.resumeStudying}
              </h2>
              {/* Chapter progress is already shown in the header meta row and the route
                  group headers, so the summary adds only the topics-studied aggregate. */}
              <p
                className="mt-2 text-sm text-slate-600"
                aria-label={`${t.topicProgress}: ${overallTopics.completed}/${overallTopics.total}`}
              >
                {t.topicProgress}: {overallTopics.completed}/{overallTopics.total}
              </p>
              {resumeChapter ? (
                <ViewLink
                  view="manual"
                  chapterId={resumeChapter.id}
                  data-testid="resume-link"
                  onClick={() => {
                    focusChapterTitleAfterChange.current = true;
                  }}
                  className="ds-btn ds-btn-primary mt-3"
                >
                  {t.resume}: {resumeChapter.order}. {resumeChapter.title[language]}
                  <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                </ViewLink>
              ) : (
                <p className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700">
                  <CircleCheck aria-hidden="true" className="h-4 w-4" />
                  {t.allChaptersComplete}
                </p>
              )}
            </section>
          ) : null}
          <nav aria-label={t.chapterNav} className="eco-catalog-stack">
            {chapterGroups.map((group) => {
              const groupLabel = group.title[language];
              const groupCompletion = chapterCompletion(group.chapters, completedChapterIds);
              return (
                <section key={group.key} role="group" aria-label={groupLabel}>
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <TrackMark track={group.key} className="h-5 w-5" />
                      <h2 className="eco-subhead min-w-0 break-words">{groupLabel}</h2>
                    </div>
                    <span
                      className="eco-tag shrink-0"
                      aria-label={`${groupLabel} · ${t.chapterProgress}: ${groupCompletion.completed}/${groupCompletion.total}`}
                    >
                      {groupCompletion.completed}/{groupCompletion.total}
                    </span>
                  </div>
                  <ul className="eco-manual-grid">{group.chapters.map(renderChapterCard)}</ul>
                </section>
              );
            })}
          </nav>
        </div>
      )}
    </div>
  );
}
