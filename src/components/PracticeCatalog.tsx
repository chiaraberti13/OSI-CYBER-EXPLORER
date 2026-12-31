import { useState } from 'react';
import { ArrowRight, FlaskConical, Layers, ListChecks, Search } from 'lucide-react';
import { LAB_CATEGORIES, VIEW_REGISTRY, VIEW_ORDER } from '../content/viewRegistry';
import { manualStats } from '../lib/studyManual';
import { useStore } from '../store';
import ViewLink from './ViewLink';

export default function PracticeCatalog() {
  const language = useStore((s) => s.language);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const tr = (it: string, en: string) => (language === 'it' ? it : en);
  const labs = VIEW_ORDER.filter((id) => VIEW_REGISTRY[id].group === 'labs');
  const normalize = (value: string) =>
    value
      .toLocaleLowerCase()
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '');
  const matching = labs.filter((id) => {
    const item = VIEW_REGISTRY[id];
    return (
      (category === 'all' || item.category === category) &&
      normalize([item[language], item.hintIt, item.hintEn, item.keywords].join(' ')).includes(normalize(query.trim()))
    );
  });
  return (
    <div className="eco-page eco-catalog-stack">
      <header className="ds-page-head">
        <p className="ds-eyebrow">OSI Cyber Explorer</p>
        <h1 className="ds-h1">{tr('Pratica', 'Practice')}</h1>
        <p className="ds-lead">
          {tr(
            'Esplora i laboratori originali e torna alla teoria collegata.',
            'Explore the original labs and return to the related theory.'
          )}
        </p>
      </header>
      <div className="eco-stats">
        <div className="eco-stat">
          <div className="eco-stat-top">
            <strong>{labs.length}</strong>
            <FlaskConical className="eco-stat-icon" aria-hidden="true" />
          </div>
          <span>{tr('Laboratori', 'Labs')}</span>
        </div>
        <div className="eco-stat">
          <div className="eco-stat-top">
            <strong>{LAB_CATEGORIES.length}</strong>
            <Layers className="eco-stat-icon" aria-hidden="true" />
          </div>
          <span>{tr('Categorie', 'Categories')}</span>
        </div>
        <div className="eco-stat">
          <div className="eco-stat-top">
            <strong>{manualStats().guidedLabs}</strong>
            <ListChecks className="eco-stat-icon" aria-hidden="true" />
          </div>
          <span>{tr('Esercitazioni guidate', 'Guided exercises')}</span>
        </div>
        <div className="eco-stat">
          <div className="eco-stat-top">
            <strong>{matching.length}</strong>
            <Search className="eco-stat-icon" aria-hidden="true" />
          </div>
          <span>{tr('Risultati visibili', 'Visible results')}</span>
        </div>
      </div>
      <section className="eco-controls" aria-labelledby="practice-recommended">
        <h2 className="eco-subhead" id="practice-recommended">
          {tr('Attività consigliata', 'Recommended activity')}
        </h2>
        <p>
          {tr(
            'Osserva l’incapsulamento dei pacchetti prima di analizzare i protocolli.',
            'Observe packet encapsulation before analyzing protocols.'
          )}
        </p>
        <div className="eco-actions">
          <ViewLink view="osi" className="ds-btn ds-btn-primary">
            {VIEW_REGISTRY.osi[language]} <ArrowRight size={16} aria-hidden="true" />
          </ViewLink>
        </div>
      </section>
      <div className="eco-controls">
        <div className="eco-searchrow">
          <label>
            {tr('Cerca laboratorio', 'Search labs')}
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
        </div>
        <div className="eco-pills">
          {[{ id: 'all', it: 'Tutti', en: 'All' }, ...LAB_CATEGORIES].map((c) => (
            <button
              key={c.id}
              type="button"
              className="ds-btn"
              aria-pressed={category === c.id}
              onClick={() => setCategory(c.id)}
            >
              {c[language]}
            </button>
          ))}
        </div>
        <div className="eco-searchmeta">
          <span className="eco-count" role="status">
            {matching.length}/{labs.length} {tr('laboratori', 'labs')}
          </span>
          <button
            type="button"
            className="ds-btn"
            onClick={() => {
              setQuery('');
              setCategory('all');
            }}
          >
            {tr('Azzera filtri', 'Reset filters')}
          </button>
        </div>
      </div>
      {matching.length === 0 && <p>{tr('Nessuna corrispondenza', 'No matches')}</p>}
      {LAB_CATEGORIES.map((c) => {
        const entries = matching.filter((id) => VIEW_REGISTRY[id].category === c.id);
        if (!entries.length) return null;
        return (
          <section key={c.id} className="space-y-3">
            <h2 className="ds-h2 eco-subhead">
              {c[language]} · {entries.length}
            </h2>
            <div className="eco-grid">
              {entries.map((id) => {
                const item = VIEW_REGISTRY[id];
                const Icon = item.icon;
                return (
                  <ViewLink className="eco-card" key={id} view={id}>
                    <span className="eco-tile">
                      <Icon aria-hidden="true" />
                    </span>
                    <h3>{item[language]}</h3>
                    <p>{language === 'it' ? item.hintIt : item.hintEn}</p>
                    <span className="eco-actions items-center">
                      {tr('Apri', 'Open')}
                      <ArrowRight size={16} aria-hidden="true" />
                    </span>
                  </ViewLink>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
