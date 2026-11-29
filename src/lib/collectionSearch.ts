export type GlossarySearchScope = 'all' | 'term' | 'definition';

export interface HighlightSegment {
  text: string;
  match: boolean;
}

interface GlossaryEntry {
  term: string;
  definition: { en: string; it: string };
}

/**
 * Fold a string for searching: strip diacritics and lowercase in a
 * locale-independent way, so "crittografia" and "crittografìa", or "e" and
 * "è", compare equal and a Turkish host does not lowercase ASCII "I"
 * differently.
 *
 * For the Latin + Italian-accent content this app ships, the fold stays 1:1 in
 * length (one precomposed code point in, one base code point out), which lets
 * {@link highlightSegments} reuse the folded offsets against the original text.
 * Callers that rely on that alignment must guard against the rare case where it
 * does not hold (see the length check in highlightSegments).
 */
export function foldText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

export function normalizedQuery(query: string): string {
  return foldText(query.trim());
}

function isWordChar(ch: string): boolean {
  return /[\p{L}\p{N}]/u.test(ch);
}

/**
 * Split a query (or any text) into folded word tokens. Punctuation and spaces
 * are separators, so "GRE over IPsec" becomes ["gre", "over", "ipsec"].
 */
export function tokenize(value: string): string[] {
  const folded = foldText(value).trim();
  if (!folded) return [];
  return folded.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
}

/**
 * Does `token` start a word inside the already-folded `haystack`? This is the
 * key to precise filtering: "ip" matches the word "IP"/"IPsec" but not the
 * middle of "equipment", and "port" matches "port"/"porta" but not "transport"
 * or "support". Naive substring matching treated those as hits and kept almost
 * the whole glossary visible for short, common queries.
 */
function wordStartsWith(haystack: string, token: string): boolean {
  if (!token) return false;
  let from = haystack.indexOf(token);
  while (from !== -1) {
    if (from === 0 || !isWordChar(haystack[from - 1])) return true;
    from = haystack.indexOf(token, from + 1);
  }
  return false;
}

// Relevance weights. A term hit always outranks a definition-only hit, so the
// entry a user typed surfaces at the top of the list instead of being buried
// among entries that merely mention the word in their definition.
const SCORE_TERM_EXACT = 1000;
const SCORE_TERM_WORD = 200;
const SCORE_TERM_SUBSTRING = 80;
const SCORE_DEFINITION_WORD = 10;

/**
 * Score one query token against a single entry under the given scope.
 * Returns `null` when the token does not satisfy the scope (the whole entry is
 * then dropped, so multi-word queries behave as AND: every token must match).
 */
function scoreToken(
  termFolded: string,
  definitionFolded: string,
  token: string,
  scope: GlossarySearchScope
): number | null {
  const termExact = termFolded === token;
  const termWord = termExact || wordStartsWith(termFolded, token);
  // Terms are short, so an interior substring ("sec" -> "IPsec") is still a
  // useful, low-noise match; definitions are long prose, so they only match on
  // a word boundary.
  const termSubstring = termWord || termFolded.includes(token);
  const definitionWord = wordStartsWith(definitionFolded, token);

  if (scope === 'term') {
    if (termExact) return SCORE_TERM_EXACT;
    if (termWord) return SCORE_TERM_WORD;
    if (termSubstring) return SCORE_TERM_SUBSTRING;
    return null;
  }

  if (scope === 'definition') {
    return definitionWord ? SCORE_DEFINITION_WORD : null;
  }

  // scope === 'all'
  let score = 0;
  if (termExact) score += SCORE_TERM_EXACT;
  else if (termWord) score += SCORE_TERM_WORD;
  else if (termSubstring) score += SCORE_TERM_SUBSTRING;
  if (definitionWord) score += SCORE_DEFINITION_WORD;
  return score > 0 ? score : null;
}

/**
 * Filter and rank glossary entries for a query.
 *
 * - Accent-insensitive and locale-independent (see {@link foldText}).
 * - Word-boundary matching in definitions removes the substring noise that used
 *   to keep most of the list visible for short queries.
 * - Multi-word queries are AND: an entry must match every token.
 * - Results are ranked by relevance (term hits first), then by term length and
 *   locale order, so the closest match leads.
 *
 * An empty query returns every entry, untouched, for browsing.
 */
export function filterGlossaryTerms<T extends GlossaryEntry>(
  terms: readonly T[],
  query: string,
  scope: GlossarySearchScope,
  language: 'en' | 'it'
): T[] {
  const tokens = tokenize(query);
  if (tokens.length === 0) return [...terms];

  const scored: { item: T; score: number }[] = [];
  for (const item of terms) {
    const termFolded = foldText(item.term);
    const definitionFolded = foldText(item.definition[language]);
    let total = 0;
    let matchesEveryToken = true;
    for (const token of tokens) {
      const tokenScore = scoreToken(termFolded, definitionFolded, token, scope);
      if (tokenScore === null) {
        matchesEveryToken = false;
        break;
      }
      total += tokenScore;
    }
    if (matchesEveryToken) scored.push({ item, score: total });
  }

  const collator = new Intl.Collator(language, { sensitivity: 'base', numeric: true });
  scored.sort(
    (a, b) => b.score - a.score || a.item.term.length - b.item.term.length || collator.compare(a.item.term, b.item.term)
  );
  return scored.map((entry) => entry.item);
}

/**
 * Split `text` into segments, marking the parts that match the query so the UI
 * can highlight them. Matching mirrors the filter: tokens are folded and only
 * highlighted where they start a word, so "port" is not highlighted inside
 * "transport".
 */
export function highlightSegments(text: string, query: string): HighlightSegment[] {
  const tokens = tokenize(query);
  if (tokens.length === 0) return [{ text, match: false }];

  const folded = foldText(text);
  // The fold must stay aligned with the source for slice offsets to be valid;
  // if it ever changes length, fall back to a plain lowercased match.
  const searchable = folded.length === text.length ? folded : text.toLowerCase();

  const ranges: [number, number][] = [];
  for (const token of tokens) {
    let from = searchable.indexOf(token);
    while (from !== -1) {
      if (from === 0 || !isWordChar(searchable[from - 1])) {
        ranges.push([from, from + token.length]);
      }
      from = searchable.indexOf(token, from + 1);
    }
  }
  if (ranges.length === 0) return [{ text, match: false }];

  ranges.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const merged: [number, number][] = [];
  for (const [start, end] of ranges) {
    const last = merged[merged.length - 1];
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else merged.push([start, end]);
  }

  const segments: HighlightSegment[] = [];
  let cursor = 0;
  for (const [start, end] of merged) {
    if (start > cursor) segments.push({ text: text.slice(cursor, start), match: false });
    segments.push({ text: text.slice(start, end), match: true });
    cursor = end;
  }
  if (cursor < text.length) segments.push({ text: text.slice(cursor), match: false });

  return segments.length > 0 ? segments : [{ text, match: false }];
}
