import { describe, expect, it } from 'vitest';
import { filterGlossaryTerms, highlightSegments, normalizedQuery, tokenize } from './collectionSearch';

const terms = [
  { term: 'DNS', definition: { en: 'Resolves names', it: 'Risolve i nomi' } },
  { term: 'Resolver', definition: { en: 'A DNS client', it: 'Un client DNS' } }
] as const;

describe('collection search', () => {
  it('trims and normalizes a query', () => {
    expect(normalizedQuery('  DnS  ')).toBe('dns');
    expect(normalizedQuery('IPsec')).toBe('ipsec');
  });

  it('filters glossary fields according to the selected scope', () => {
    expect(filterGlossaryTerms(terms, 'dns', 'all', 'en')).toHaveLength(2);
    expect(filterGlossaryTerms(terms, 'dns', 'term', 'en')).toEqual([terms[0]]);
    expect(filterGlossaryTerms(terms, 'dns', 'definition', 'en')).toEqual([terms[1]]);
    expect(filterGlossaryTerms(terms, 'nomi', 'definition', 'it')).toEqual([terms[0]]);
    expect(
      filterGlossaryTerms([{ term: 'IPsec', definition: { en: 'Security', it: 'Sicurezza' } }], 'ipsec', 'term', 'en')
    ).toHaveLength(1);
  });

  it('preserves text while identifying every case-insensitive match', () => {
    const segments = highlightSegments('DNS uses dns resolvers', ' DNS ');
    expect(segments.map((segment) => segment.text).join('')).toBe('DNS uses dns resolvers');
    expect(segments.filter((segment) => segment.match).map((segment) => segment.text)).toEqual(['DNS', 'dns']);
  });

  it('does not create highlight segments for blank or missing matches', () => {
    expect(highlightSegments('HTTPS', ' ')).toEqual([{ text: 'HTTPS', match: false }]);
    expect(highlightSegments('HTTPS', 'dns')).toEqual([{ text: 'HTTPS', match: false }]);
  });

  it('matches definitions only on word boundaries so short queries stop over-matching', () => {
    const noise = [
      { term: 'IPsec', definition: { en: 'A Layer 3 suite', it: 'Una suite di livello 3' } },
      { term: 'Switch', definition: { en: 'Network equipment on a LAN', it: 'Apparato di rete' } },
      { term: 'Transport', definition: { en: 'Moves segments end to end', it: 'Sposta i segmenti' } }
    ] as const;

    // "ip" matches IPsec (word start in the term). "Switch" mentions
    // "equipment" (interior "ip") — the old substring filter kept it, now it is
    // dropped because "ip" does not start a word in the definition.
    const ip = filterGlossaryTerms(noise, 'ip', 'all', 'en').map((t) => t.term);
    expect(ip).toEqual(['IPsec']);
  });

  it('still allows an interior substring match inside a short term', () => {
    // Terms are short, so "sec" -> "IPsec" stays a useful match.
    const entries = [{ term: 'IPsec', definition: { en: 'Security', it: 'Sicurezza' } }] as const;
    expect(filterGlossaryTerms(entries, 'sec', 'term', 'en')).toHaveLength(1);
  });

  it('ranks term matches above definition-only matches', () => {
    const ranked = filterGlossaryTerms(terms, 'dns', 'all', 'en').map((t) => t.term);
    // DNS (the term itself) outranks Resolver (only its definition mentions DNS).
    expect(ranked).toEqual(['DNS', 'Resolver']);
  });

  it('is accent and case insensitive', () => {
    const accented = [{ term: 'Crittografia', definition: { en: 'Encryption', it: 'Protezione dei dati' } }] as const;
    expect(filterGlossaryTerms(accented, 'crittografìa', 'term', 'it')).toHaveLength(1);
    expect(normalizedQuery('Crittografìa')).toBe('crittografia');
  });

  it('treats multi-word queries as AND across tokens', () => {
    const multi = [
      { term: 'GRE', definition: { en: 'Used inside IPsec (GRE over IPsec)', it: 'Dentro IPsec' } },
      { term: 'TLS', definition: { en: 'Transport Layer Security', it: 'Sicurezza del trasporto' } }
    ] as const;
    expect(filterGlossaryTerms(multi, 'gre ipsec', 'all', 'en').map((t) => t.term)).toEqual(['GRE']);
    expect(tokenize(' GRE over  IPsec ')).toEqual(['gre', 'over', 'ipsec']);
  });

  it('highlights word-start matches but not interior substrings', () => {
    const segments = highlightSegments('Transport uses a port', 'port');
    expect(segments.map((s) => s.text).join('')).toBe('Transport uses a port');
    // Only the standalone "port" is highlighted, not the "port" inside "Transport".
    expect(segments.filter((s) => s.match).map((s) => s.text)).toEqual(['port']);
  });
});
