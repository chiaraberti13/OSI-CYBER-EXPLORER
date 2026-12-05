# Roadmap — OSI Cyber Explorer

> Fonte unica di pianificazione. Ruoli e competenze: vedi [COMPETENZE.md](COMPETENZE.md).
> Protocollo di sviluppo: vedi [../AGENTS.md](../AGENTS.md).

## Obiettivi del prodotto (criterio di filtro di ogni proposta)

Laboratorio interattivo e bilingue (IT/EN) per studiare il modello OSI, l'incapsulamento dei
pacchetti e la sicurezza di rete livello per livello, orientato alle certificazioni CCNA 200-301 ed
eJPT. Pubblico: studenti e candidati alle certificazioni. Valore: apprendimento rapido tramite
riferimenti consultabili (glossario, porte, protocolli, dispositivi), laboratori guidati e un
manuale di studio. Stack: React 19 + TypeScript + Vite + Tailwind, store Zustand, test Vitest +
Playwright. Nessun backend: SPA statica deployata su Vercel.

## Assessment (baseline del 2026-11-29)

Comandi eseguiti e esiti reali:

| Verifica                | Comando                | Esito                                                                     |
| ----------------------- | ---------------------- | ------------------------------------------------------------------------- |
| Installazione           | `npm ci`               | OK                                                                        |
| Test (unit + component) | `npm run test`         | 891 → **897** passati (101 file)                                          |
| Typecheck               | `npm run typecheck`    | OK                                                                        |
| Lint                    | `npm run lint`         | OK (eslint, 0 problemi)                                                   |
| Formato                 | `npm run format:check` | File sorgente OK (AGENTS.md e COMPETENZE.md non formattati: preesistente) |
| Build                   | `npm run build`        | OK (warning chunk >500kB preesistente, non correlato)                     |

Classificazione: **progetto maturo**. Il focus di questa sessione è stato ristretto dall'utente a un
difetto di qualità preciso: la ricerca del glossario non filtrava bene.

## Matrice delle evidenze — difetto di ricerca del glossario

Codice: `src/lib/collectionSearch.ts`, `src/components/GlossaryModal.tsx`,
`src/components/SearchHighlight.tsx`, dati `src/content/glossaryTerms.ts` (176 termini).

Causa reale misurata: `filterGlossaryTerms` usava `String.prototype.includes()` grezzo sulle
definizioni (prosa lunga) con scope predefinito `all`. Query brevi/comuni restavano quasi senza
filtro. Misura su 176 termini (scope `all`, IT) prima dell'intervento:

| Query            | Visibili PRIMA | Visibili DOPO | Note                                                           |
| ---------------- | -------------- | ------------- | -------------------------------------------------------------- |
| `to`             | 147/176        | 20/176        | `to` non combacia più dentro le parole                         |
| `ip`             | 61/176         | 41/176        | top: IPsec, TCP/IP, IP Address (ordinati)                      |
| `port`           | 49/176         | 34/176        | i termini "Port…" ora in cima                                  |
| `protocol`       | 45/176         | 45/176        | match legittimi (le definizioni parlano davvero di protocolli) |
| `layer`          | 4/176          | 3/176         |                                                                |
| `crittografia`   | n/d (accento)  | 3/176         | ora insensibile ad accenti                                     |
| `gre over ipsec` | —              | 1/176 (GRE)   | query multi-parola in AND                                      |

Evidenza nell'app reale (preview buildata, `#/glossary`): 176 → `ip` 41 (top IPsec, TCP/IP,
IP Address) → `gre over ipsec` 1 (GRE).

## Attività

| ID       | Titolo                                                                                   | Stato        | Priorità | Dipendenze | Criteri di chiusura                                                                                                                                                                       | Test/Evidenze                                                                            |
| -------- | ---------------------------------------------------------------------------------------- | ------------ | -------- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| ASSESS-1 | Baseline reale (build/test/lint/typecheck)                                               | DONE         | —        | —          | Comandi eseguiti e registrati                                                                                                                                                             | Tabella assessment                                                                       |
| SEARCH-1 | Ricerca glossario: fine over-matching                                                    | FEATURE_DONE | Alta     | —          | Match su confine di parola nelle definizioni; sottostringa consentita solo nei termini brevi; ranking termini-prima; multi-token AND; insensibile ad accenti/maiuscole; test mirati verdi | `src/lib/collectionSearch.test.ts` (+6 test), `GlossaryModal.test.tsx`, smoke Playwright |
| SEARCH-2 | UI: risultati ordinati per rilevanza quando si cerca; indice alfabetico in navigazione   | FEATURE_DONE | Alta     | SEARCH-1   | Lista piatta ordinata con query attiva, gruppi A–Z senza query                                                                                                                            | `GlossaryModal.tsx`, test componente                                                     |
| QA-FINAL | Validazione finale estesa (suite E2E completa, axe, audit dipendenze, verifiche release) | TODO         | Media    | SEARCH-1/2 | Eseguire `npm run verify` completo e suite Playwright in fase di consolidamento                                                                                                           | differita                                                                                |

## Verifiche finali differite

- Suite E2E Playwright completa e controlli di accessibilità axe (QA-FINAL): non eseguite in questa
  sessione mirata; i test unitari e componente coprono il comportamento di ricerca. Da eseguire nella
  fase di consolidamento.
- `npm run verify` (catena completa incl. size-limit, scorecard, content review): differito.

## Distinzione stato

- **Feature complete**: il difetto di ricerca del glossario è risolto, verificato con test mirati e
  smoke nell'app reale, e pubblicato su main.
- **Production ready**: subordinato a QA-FINAL (verifiche estese sopra).

## Uniformazione Design System, UI/UX e Visual Identity (DS)

Standard canonico: [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md); kit condiviso v2.0.0 (`src/ds/`,
`public/ds-theme-init.js`, `src/ds/MANIFEST.json`) copiato verbatim dal repository
canonico COMPTIA-SECURITY-SY0-701 con `npm run ds:sync -- <percorso>` e verificato con
`npm run ds:check`. Competenze: [COMPETENZE.md](COMPETENZE.md) (Design System Specialist,
Accessibility Specialist, Frontend Engineer, Localization Engineer, QA Lead).
Storico: una prima tranche DS-01 (allineamento della presentazione, scheda precedente)
era già su `main` il 2026-12-04; la sessione del 2026-12-04 la ha ri-adeguata per intero
al kit v2.0.0 (header unico con drawer hamburger sempre a destra, selettore IT|EN e
sole|luna identico, chiave `ds-theme` con migrazione del tema precedente, icone Lucide).
Nota: in OSI la Sidebar e la vecchia Topbar sono state sostituite dall'header del kit (navigazione in drawer sotto la soglia); il tema Dark è stato completato con un ponte Tailwind → `--ds-*` in `src/index.css` e axe a 0 violazioni in Light/Dark × 1440/390 (IT) più 390 Dark (EN).

| ID    | Stato                                                                               | Priorità     | Dipendenze     | Criteri di chiusura                                                                                                                                                                                                                                                                                              | Evidenza reale                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ----- | ----------------------------------------------------------------------------------- | ------------ | -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| DS-01 | FEATURE_DONE                                                                        | P0           | —              | Kit v2.0.0 adottato; Light e Dark completi; header/hamburger/selettore tema identici agli altri repository; nessuna modifica a contenuti, logica, sicurezza o dati; IT/EN invariati                                                                                                                              | `ds:check` (8 file integri); `ds:contrast` 110/110 coppie; typecheck, eslint, prettier verdi; unit 898/898; e2e 106 casi: 105/106 nella run completa, il caso in errore (contrasto misurato a metà transizione colore sui chip di filtro del manuale) corretto rimuovendo la transizione e riesaminato 3 volte con esito verde (Chromium, axe WCAG 2.2 AA incluso)                                                                                                                                                                                                                                      |
| DS-02 | BLOCKED                                                                             | P1           | push su `main` | Le URL pubbliche Vercel servono il nuovo header/tema e superano uno smoke test                                                                                                                                                                                                                                   | Le URL `*.vercel.app` non sono raggiungibili da questo ambiente (proxy in uscita); sblocco: smoke da una rete con accesso o verifica dalla dashboard Vercel dopo il push                                                                                                                                                                                                                                                                                                                                                                                                                                |
| DS-03 | PARTIAL                                                                             | P1           | DS-01          | Matrice responsive estesa (320/375/390/430/768/1024/1440/1920, landscape, zoom 200%, text scaling) senza overflow e con target ≥ 44 px                                                                                                                                                                           | Coperti dagli e2e e dall'audit axe i viewport del repository (almeno 320 e 1280/1440 in Light e Dark); mancano 375/430, landscape, zoom e text scaling su tutte le viste                                                                                                                                                                                                                                                                                                                                                                                                                                |
| DS-04 | TODO                                                                                | P2           | DS-03          | Regressione visiva con baseline Light/Dark × IT/EN                                                                                                                                                                                                                                                               | Non eseguita: nessuna baseline di screenshot nel repository                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| DS-05 | TODO                                                                                | P2           | DS-03          | Cross-browser (Firefox/WebKit), Lighthouse su build di produzione, revisione madrelingua dei nuovi `aria-label`, prova con tecnologie assistive reali, stampa e `forced-colors`                                                                                                                                  | Non eseguita: in questo ambiente solo Chromium; servono revisori umani                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| DS-06 | FEATURE_DONE                                                                        | P0           | DS-03          | Tutti i controlli di azione sono `ds-btn` (varianti default/primary/ghost/danger/success/link, `--sm`, `--icon`, `--block`) con stessa geometria computata (44 px, raggio 8 px, 14 px/600 o 12 px/600 per `--sm`, bordo 1 px) in Light e Dark; stili di pulsante propri delle app rimossi; eccezioni documentate | Audit su 597 pulsanti × Light/Dark; 34 file migrati; pulsanti su pannelli terminale scuri leggibili in Light (contrasto AA); `shrink-0` sulle sotto-tab; vitest 898/898; e2e 106/106                                                                                                                                                                                                                                                                                                                                                                                                                    |
| DS-07 | FEATURE_DONE                                                                        | P0           | DS-06          | Stessa impostazione grafica in ogni sezione di ogni app (card, titoli, campi, tabelle, codice, link, scala tipografica) adattata al contenuto, senza testo tagliato né elementi compromessi; header con controlli e logo alla stessa altezza                                                                     | Audit computato a 393 px Light/Dark su tutte le viste delle app (stili di titoli, card, campi, label, tabelle, codice, badge, link; clipping/overflow/ellissi): card 12 px/1 px/20 px senza ombra in tutte; campi 44 px/16 px/bordo marcato; titoli peso 700 su scala 12–30 px; testo corrente ≥ 14 px; testo troncato ora a capo; header 36 px (logo incluso, seg 32 px interni). Test: typecheck, lint, vitest e prettier verdi; e2e 106/106 (vitest 898/898). Verificato a 393 px; 320 px solo per l'header (header.spec). Residuo: padding delle card annidate OSI (20/16/12/8 per livello, voluto) |
| DS-10 | FEATURE_DONE                                                                        | P0           | DS-07          | Stato selezionato sempre pieno (nessun grigio su touch), pulsanti d'azione a parola singola, blocchi impilati mai attaccati in tutte le app                                                                                                                                                                      | Kit aggiornato (selezionato = primario pieno, hover solo con puntatore); pulsanti d'azione dei laboratori a parola singola tramite `ShortLabel` (testo completo nel nome accessibile, WCAG 2.5.3). Test: audit hover e sezioni adiacenti a 393 px Light/Dark = 0 problemi (i contatti rilevati nelle card differite erano artefatti di `content-visibility`); vitest 898/898; e2e 106/106.                                                                                                                                                                                                              |
| DS-11 | Header: collasso misurato sull'ingombro reale, altezze uniformi, brand mai troncato | FEATURE_DONE | P0             | DS-10                                                                                                                                                                                                                                                                                                            | Nessuna voce di menu fuori formato a nessuna larghezza; header alto 57 px e pill da 28 px in tutte le app; titolo/sottotitolo del brand senza ellissi                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Causa: soglie fisse (768/1024/1280) che non conoscevano numero e lunghezza delle voci; i tab andavano a capo e il titolo veniva troncato. Fix nel kit: misura dell'ingombro prima del paint (`data-fit`), tab su una riga a 36 px, brand che manda a capo il titolo. Test: audit a 40 larghezze (340–1900 px) × IT/EN × 5 app = 0 overflow, 0 troncamenti, altezze uniformi; `e2e/header.spec.ts` reso indipendente dal breakpoint. |

Pubblicazione: vedi il registro dei commit su `main`; l'esito del deploy Vercel non è verificato (DS-02).
