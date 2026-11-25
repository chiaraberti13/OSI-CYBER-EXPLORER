<p align="center"><img src="assets/banner.svg" alt="OSI Cyber Explorer" width="100%"></p>

<p align="center"><a href="README.md">🇬🇧 English</a> · <a href="README.it.md">🇮🇹 Italiano</a></p>

<p align="center">
  <img src="https://github.com/chiaraberti13/OSI-Cyber-Explorer/actions/workflows/ci.yml/badge.svg" alt="CI">
  <img src="https://img.shields.io/badge/status-active-F2C94C?style=flat-square" alt="Active">
  <img src="https://img.shields.io/badge/category-CYBERSECURITY-22D3EE?style=flat-square" alt="Cybersecurity">
  <img src="https://img.shields.io/badge/stack-React%20%2B%20TypeScript-8B949E?style=flat-square" alt="React and TypeScript">
  <img src="https://img.shields.io/badge/licence-GPL--3.0-2EA043?style=flat-square" alt="GPL-3.0">
</p>

> Laboratorio bilingue di networking e sicurezza per i percorsi **CCNA 200-301** ed **eJPT**: osserva il viaggio dei dati, studia la metodologia offensiva e comprendi le difese corrispondenti.

<p align="center"><a href="https://osi-cyber-explorer.vercel.app"><strong>Demo live</strong></a> · <a href="SECURITY.md">Sicurezza</a> · <a href="docs/THREAT_MODEL.md">Threat model</a> · <a href="docs/REPOSITORY_POSTURE.md">Postura e preview</a> · <a href="LICENSE">Licenza</a></p>

<p align="center"><a href="https://scorecard.dev/viewer/?uri=github.com/chiaraberti13/OSI-CYBER-EXPLORER"><img src="https://api.scorecard.dev/projects/github.com/chiaraberti13/OSI-CYBER-EXPLORER/badge" alt="OpenSSF Scorecard: indicatore di tendenza, non certificazione"></a></p>

---

## 🇮🇹 Italiano

## Panoramica

**OSI Cyber Explorer** trasforma il networking, l'incapsulamento e la sicurezza di rete in un laboratorio visuale. La piattaforma collega i sei domini del **CCNA 200-301 v1.1** alle famiglie di attacco e alle relative difese. Distingue gli header realmente presenti dalle funzioni concettuali dei livelli OSI superiori. Tutto è deterministico e lato client: nessun backend, nessuna AI.

Porte, comandi di piattaforma, protocolli deprecati, raccomandazioni crittografiche e riferimenti CCNA/ATT&CK seguono una [revisione tecnica semestrale](docs/TECHNICAL_CONTENT_REVIEW.md#italiano) applicata automaticamente. Ogni revisione completata è append-only, supportata da evidenze e versionata; la CI rifiuta record scaduti o variazioni delle versioni senza una nuova decisione.

Il JavaScript iniziale e delle route lazy è protetto da [budget prestazionali versionati](docs/PERFORMANCE_BUDGETS.md#italiano). Size Limit e il manifest Vite bloccano localmente le regressioni del bundle, Lighthouse CI controlla le route reali OSI e Porte e il treemap rende ogni futura ottimizzazione basata su evidenze. Il [profilo prestazionale delle liste](docs/LIST_PERFORMANCE_PROFILE.md#italiano) registra il miglioramento misurato del glossario e perché non è stata introdotta la virtualizzazione.

## 🗺️ Diagramma dell’architettura

```mermaid
flowchart TD
    accTitle: Architettura di OSI-CYBER-EXPLORER
    accDescr: Un link a un laboratorio e una scelta nella barra laterale portano allo stesso registro delle viste. L’app React carica su richiesta la vista selezionata, così manuale, mappa delle certificazioni e simulazioni possono rimandare direttamente gli uni agli altri.
    link["URL diretto al laboratorio"] --> route["Navigazione tramite hash"]
    nav["Navigazione laterale"] --> view["Vista attiva · Zustand"]
    route --> view
    view --> reg["App React · VIEW_REGISTRY"]
    reg --> guide["Manuale di studio bilingue"]
    reg --> map["Mappa delle certificazioni"]
    reg --> labs["Laboratori interattivi"]

    classDef core fill:#23313a,stroke:#7193a7,color:#f4f7f8;
    classDef output fill:#2b3035,stroke:#8b959e,color:#f4f7f8;
    class view,reg core;
    class guide,map,labs output;
```

Un link a un laboratorio e una scelta nella barra laterale portano allo stesso registro delle viste. L’app React carica su richiesta la vista selezionata, così manuale, mappa delle certificazioni e simulazioni possono rimandare direttamente gli uni agli altri.

## Funzionalità

- **Manuale di studio** — Un handbook bilingue degli argomenti da studiare, allineato a CCNA 200-301 e CompTIA Security+ SY0-701. Ogni argomento offre obiettivi di apprendimento, prerequisiti, spiegazione passo passo, esempio svolto, errori comuni e riferimenti; poi rimanda ai **laboratori guidati** — esercitazioni con consegna, passi guidati, sfida autonoma, soluzione commentata rivelabile e criteri di autoverifica — che aprono il laboratorio interattivo corrispondente. I capitoli coprono l'intera dorsale **CCNA 200-301** (modello OSI e incapsulamento, Ethernet/switching, subnetting IPv4/VLSM, VLAN/802.1Q/Spanning Tree, routing con OSPF, servizi IP, fondamenti di sicurezza, attacchi e kill chain, difese di rete, componenti e architetture, IPv6, accesso/EtherChannel/wireless, servizi IP estesi, sicurezza CCNA, automazione), un'**estensione Security+/avanzata** (crittografia/VPN/PKI/TLS, identità e AAA, hardening/detection/risposta agli incidenti, segmentazione, sicurezza di routing e control plane, disponibilità e DoS, sicurezza del piano di gestione e telemetria, resilienza e ripristino, sicurezza dell'access layer Layer 2) e una **traccia dedicata eJPT** di penetration testing (metodologia, applicazioni web, exploitation e post-exploitation), insegnata autorizzazione-first e accoppiata alla difesa che ferma ogni tecnica. Un [percorso di studio](docs/STUDY_PATH.md#italiano) bilingue ordina i due percorsi di certificazione.
- **Diagrammi concettuali** — Schemi SVG bilingui su perimetro/traffico interno, consegna email e fasi del penetration test, con alternative testuali e supporto ai temi chiaro/scuro.
- **Web Application Lab eJPT (EJPT-06)** — Fixture offline per ricognizione HTTP, content discovery, throttling del login e classificazione BOLA/IDOR. Mostra richieste/risposte, correzioni server-side e test di regressione; non invia traffico, usa credenziali o contatta endpoint esterni.
- **URL condivisibili dei laboratori** — Ogni vista ha una route `#/<id>` derivata dalla registry, titolo bilingue, link nativi e comportamento prevedibile su refresh e Indietro/Avanti. Le route sconosciute tornano alla mappa didattica integrata. Vedi [comportamento degli URL](docs/VIEW_ROUTING.md#italiano).
- **Mappa delle certificazioni** — I domini ufficiali CCNA ed eJPT, con pesi, obiettivi, sotto-obiettivi, livello di prova e collegamenti reali. La [matrice versionata](docs/CCNA_BLUEPRINT_COVERAGE.md#italiano) traccia 53 obiettivi e 58 sotto-obiettivi CCNA 200-301 v1.1, oltre ai 22 obiettivi eJPT, distinguendo teoria, esercizi guidati, laboratori interattivi e coperture parziali. I test impediscono destinazioni obsolete e obiettivi operativi dichiarati completi senza esercitazione. È una guida esplorativa senza quiz, voti o simulazione d'esame.
- **Tracciatore di percorso** — Segui un singolo pacchetto attraverso la topologia e osserva ogni decisione nell'ordine in cui avviene: il test locale-o-remoto sull'host, ARP o il default gateway, il lookup nella CAM table dello switch, allowed list e native VLAN sul trunk, la SVI, la ACL nella direzione in cui è davvero applicata, la decisione di routing e il NAT overload. Il percorso viene tracciato in andata e ritorno, quindi una ACL stateless applicata in ingresso su una sola SVI si vede filtrare una direzione e non l'altra.
- **Network Fundamentals Lab** — Esploratore IPv4 e subnetting con rete, broadcast, host, subnet mask, wildcard e rappresentazione binaria; esploratore IPv6 che accetta anche la notazione mista con IPv4 incorporato; confronto TCP/UDP, diagnostica delle interfacce, componenti di rete con la decisione che prendono e il confine che creano, architetture di topologia da due e tre livelli a spine-leaf, WAN e cloud, cablaggio in rame e fibra con piedinatura T568A/B e autonegoziazione, concetti di switching (learning, forwarding, flooding, aging), fondamenti di virtualizzazione (hypervisor, container, VRF), verifica dei parametri IP sul client per sistema operativo e collegamenti attacco-difesa. Un **pianificatore VLSM** trasforma un blocco e una lista di requisiti nel piano di indirizzamento: alloca dal requisito più grande al più piccolo — la regola di ordinamento che fa entrare i conti — e riporta gli indirizzi sprecati da ogni subnet, la quota di blocco consumata e il primo indirizzo ancora libero. Un’esercitazione su **MTU e frammentazione** calcola cosa un tunnel lascia davvero al pacchetto interno (GRE, IPsec, GRE over IPsec, VXLAN, PPPoE), divide un pacchetto troppo grande in frammenti con payload multipli di 8 byte — perché il campo fragment offset conta in unità di 8 — e mostra i due modi in cui il router invece rifiuta: ICMP tipo 3 codice 4 con il bit DF impostato, ICMPv6 Packet Too Big in IPv6, dove i router non frammentano mai.
- **Network Access Lab** — Laboratorio su VLAN, trunk 802.1Q, STP/RSTP con metodi short e long di path cost, EtherChannel, principi radio e 802.11, accesso di gestione a dispositivi/AP/WLC e percorso descritto nella GUI del WLC per una WLAN WPA2 PSK, con simulazioni deterministiche e matrice bilingue degli attacchi e delle difese di livello 2. La **convergenza STP** esegue poi l'algoritmo vero su quattro switch a maglia con tre loop fisici: elezione della root sul Bridge ID, costo cumulativo, una root port per switch non root e una designated port per segmento, con il criterio che ha deciso ogni porta indicato esplicitamente — costo, Bridge ID o Port ID — e gli alberi per VLAN di PVST+ visibili cambiando VLAN. Un’esercitazione sulla **CAM table** riesegue una sequenza di trame ed etichetta ogni decisione — forwarding, flooding, filtering — con il motivo che l’ha prodotta: unknown unicast inondato ma non per questo un broadcast, trama filtrata perché la destinazione è sulla stessa porta di ingresso, spostamento di un MAC, aging su 300 secondi di _inattività_ e indicizzazione per VLAN che rende ignoto in una VLAN un indirizzo noto in un’altra. Un’esercitazione su **Port Security** mostra poi perché le tre violation mode non sono equivalenti: protect scarta in silenzio assoluto, senza nemmeno incrementare il contatore di violazioni; restrict scarta, conta e segnala; shutdown — la predefinita — porta la porta in err-disable trascinandosi dietro l’host legittimo.
- **IP Connectivity Lab** — Output `show ip route` annotato, lookup interattivo della routing table, longest-prefix match, rotte statiche, costo e adiacenze OSPFv2, elezione DR/BDR non preemptive osservabile, first-hop redundancy (HSRP/VRRP) e protezione del control plane. Un’**esercitazione SPF** esegue Dijkstra su una topologia di cinque router in area singola tenendo un insieme di predecessori a costo uguale, così il bilanciamento ECMP diventa visibile invece che arbitrario: due percorsi pareggiano con la reference bandwidth predefinita, uno dei due è dieci volte più veloce, e alzare auto-cost reference-bandwidth scioglie il pareggio a favore del collegamento rapido. I collegamenti si possono far cadere per osservare la riconvergenza e i router che restano isolati.
- **IP Services Lab** — DHCP/relay e DNS dal punto di vista del client, NAT/PAT con allocazione delle porte fedele ai range, NTP, SNMPv3, Syslog, QoS e SSH con calcoli interattivi, configurazioni IOS e matrice attacco-difesa. Un’**esercitazione DORA** percorre lo scambio messaggio per messaggio con indirizzi, porte UDP e campo giaddr, spiega perché la REQUEST torna in broadcast dopo che il client ha già scelto il server, e riproduce i modi in cui lo scambio si rompe restando apparentemente configurato: ip helper-address mancante, pool esaurito, DHCP snooping che scarta un messaggio del server su porta untrusted e Option 82 che arriva con giaddr a zero.
- **Security Fundamentals Lab** — Valutatore ACL IPv4, AAA, VPN/IPsec, firewall, IDS/IPS, PKI, NAC, confronto da WEP a WPA3 con la sequenza di configurazione WPA2 PSK, sicurezza wireless ed endpoint con hardening IOS e limiti operativi delle difese. Un costruttore di **wildcard al contrario** lavora nel verso in cui i requisiti arrivano davvero: gli dai un intervallo di indirizzi e produce la ACE, dicendo se una sola wildcard lo copre esattamente o quanti indirizzi in più coinvolge. Un **costruttore di ACL** trasforma i requisiti in una lista ordinata e fa poi l’analisi che a mano non si fa, confrontando i bit che ogni wildcard obbliga a corrispondere: distingue una riga _attiva_ da una _morta_ (coperta da una precedente che decide il contrario — il motivo per cui un deny apparentemente configurato non blocca nulla) e da una semplicemente _ridondante_, propone un ordine in cui nessuna lo è, e spara un pacchetto di prova attraverso il risultato.
- **Automation & Programmability Lab** — Architetture controller-based, underlay/overlay/fabric, REST/CRUD, JSON, configuration management e AI/ML con sicurezza della pipeline e gestione del blast radius.
- **Catalogo integrato Attacco–Difesa** — Catalogo trasversale ricercabile e filtrabile delle tecniche di rete e cybersecurity. Ogni voce collega il meccanismo dell’attacco a prevenzione, rilevamento, risposta/ripristino e verifica operativa in entrambe le lingue; una matrice dominio × famiglia rende esplicita la copertura e apre direttamente il laboratorio pertinente. Otto playbook evidence-first coprono incidenti Layer 2, wireless, routing, servizi, disponibilità, credenziali, PKI/VPN e automazione.
- **Laboratorio dei percorsi d’attacco** — Otto percorsi multi-fase collegano ricognizione, accesso, propagazione, impatto, segnali osservabili, controlli difensivi e validazione per tutte le famiglie di attacco e i relativi domini CCNA.
- **Laboratorio di hardening delle configurazioni** — Confronti affiancati di configurazioni Cisco IOS/IOS XE mostrano impostazioni deboli e pattern più sicuri per Layer 2, routing, servizi IP, gestione, policy di sicurezza e automazione, con comandi `show`, avvertenze sul change e rollback.
- **Laboratorio di Detection Engineering** — Dodici casi trasversali collegano telemetria, logica comportamentale, correlazione, cause legittime alternative, validazione controllata, prima risposta e limiti analitici per tutte le famiglie di attacco.
- **Laboratorio sicurezza IPv6 e dual-stack** — Otto scenari operativi coprono RA/ND e DHCPv6 rogue, esaurimento della Neighbor Cache, ICMPv6/PMTUD, extension header, frammentazione, tunnel di transizione e parità delle policy IPv4/IPv6, con evidenze, controlli, verifiche ed errori comuni.
- **Laboratorio segmentazione e confini di fiducia** — Otto scenari seguono il percorso dei pacchetti attraverso VLAN, ACL, VRF, management, guest/IoT, traffico east–west, overlay e servizi condivisi, evidenziando enforcement, verifica bidirezionale e limiti architetturali.
- **Laboratorio identità, AAA e fiducia** — Nove catene di fiducia collegano amministrazione TACACS+, RADIUS/802.1X/EAP-TLS, MAB, fallback AAA, PKI, VPN remote access, comandi privilegiati, revoca delle sessioni e lifecycle delle identità a evidenze e verifiche operative.
- **Laboratorio sicurezza del routing e control plane** — Nove scenari coprono fiducia OSPF, redistribuzione, BGP/RPKI, FHRP, uRPF, CoPP, routing dell’host, coerenza RIB/FIB e change sicuri con prove del control plane e del forwarding.
- **Laboratorio sicurezza Wireless e RF** — Nove scenari evidence-led coprono interferenza e jamming, classificazione dei rogue AP, evil twin, PMF, WPA2-Personal, transition mode WPA3, policy Enterprise/RADIUS, trust WLC/CAPWAP e isolamento guest senza confondere associazione e autorizzazione.
- **Laboratorio sicurezza VPN, IPsec e PKI** — Nove scenari seguono negoziazione IKEv2, CHILD_SA e SPI, autenticazione del peer, NAT-T, traffic selector, routing/failover del tunnel, DNS nel remote access, anti-replay/rekey e revoca dei certificati dallo stato del control plane al forwarding protetto.
- **Laboratorio disponibilità, DoS e capacità** — Nove scenari distinguono saturazione del link, backlog TCP, reflection UDP, CPU del control plane, tabelle/broadcast Layer 2, stato neighbor/riassemblaggio IPv6, capacità DNS, stato NAT/firewall e code QoS, collegando ogni risorsa esaurita alla mitigazione locale o upstream.
- **Laboratorio firewall, IDS/IPS e ispezione** — Nove scenari seguono policy ordinata, flussi stateful/asimmetrici, elaborazione NAT, IDS rispetto a IPS inline, tuning delle firme, visibilità del traffico cifrato, evasione dei parser, failure mode HA e logging dall’intento configurato all’enforcement provato.
- **Laboratorio management plane e telemetria** — Nove catene di fiducia coprono OOB rispetto a management VRF, SSH e AAA, SNMPv3, Syslog remoto, tempo attendibile, NETCONF/RESTCONF, esposizione CDP/LLDP, backup di configurazione protetti e blind spot dei collector con verifica end-to-end.
- **Laboratorio sicurezza endpoint e postura** — Nove scenari di lifecycle coprono inventario degli asset, baseline sicure, patching basato sul rischio, salute dei sensori EDR, host firewall, application control, postura NAC continua, privilegi locali e isolamento/riammissione coordinati.
- **Laboratorio sicurezza DNS, web e applicativa** — Nove scenari seguono risoluzione e delega DNS, recursion/rebinding, tunneling e DoH, identità TLS, parsing HTTP tra proxy, injection server-side, controlli browser/sessione e autorizzazione degli oggetti API.
- **Laboratorio email, phishing e human layer** — Nove scenari seguono SPF/DKIM/DMARC, domini lookalike, credential phishing adversary-in-the-middle, allegati malevoli, link/QR e redirect, BEC, OAuth consent, segnalazione dell’utente e recovery coordinato.
- **Laboratorio sicurezza Layer 2 e first-hop** — Nove scenari seguono confine fisico della porta, ruoli edge data/voice, CAM e Port Security, trunk/native VLAN, DHCP Snooping, DAI/IP Source Guard, protezioni STP, coerenza EtherChannel e contenimento controllato.
- **Laboratorio di resilienza e ripristino** — Dodici procedure coprono infrastruttura fisica, Layer 2, gateway, routing, servizi IP, wireless, esaurimento capacità, telemetria, AAA, PKI/VPN, automazione e ransomware, con dipendenze, continuità minima, condizioni di arresto, validazione e rischio residuo.
- **Laboratorio delle evidenze operative** — Output IOS, log, dati di route monitoring e audit di automazione annotati. Separa l’osservazione grezza dall’interpretazione, dalle fonti di correlazione e dai limiti del singolo artefatto.
- **Laboratorio dei controlli difensivi** — Catalogo defense-in-depth organizzato per funzioni preventive, detective, di contenimento, ripristino e compensative, con enforcement, dipendenze, verifica e limiti operativi.
- **Lab Pila OSI** — Scegli un protocollo (HTTP, HTTPS, DNS, BGP, SSH, FTP, SMTP) e avvia la simulazione. L'**Ispettore Pacchetto** mostra campi realistici (IP, porte, MAC, flag e sequence number), distinguendo gli header reali dalle funzioni concettuali dei livelli OSI superiori. Velocità regolabile (0.5× / 1× / 2×) e segnali audio.
- **Lab Attacco & Difesa** — ~25 attacchi su tutti i 7 livelli (ARP poisoning, MAC flooding, spoofing IP/BGP, SYN/UDP flood, session hijacking, padding oracle, SQL injection, XSS, avvelenamento cache DNS e altri). Ognuno si svolge come una _kill chain_ passo-passo; attiva la difesa per vedere **dove** e **come** viene neutralizzato.
- **Porte & Protocolli** — Esploratore dei range IANA, dei protocolli, degli apparati e delle caratteristiche di sicurezza, senza punteggi o valutazioni. Le 20 schede dei protocolli, 45 schede porte/servizi e 31 schede apparati sono revisionate nelle due lingue e protette dai controlli di parità; le note di sicurezza distinguono le capacità del protocollo dalle garanzie della configurazione. Il confronto AAA include tracce didattiche RADIUS/TACACS+ bilingui, distingue offuscamento legacy e trasporto TLS e chiarisce applicazione delle decisioni e limiti dell’accounting. Cinque metodi EAP includono sequenze concettuali bilingui e limiti espliciti su validazione del server, provisioning e metodi legacy. Gli schemi VPN/IPsec/DTLS distinguono header visibili, dati cifrati e tag di integrità, con ambito e limiti di configurazione bilingui.
- **Stati di porta (scanning)** — Un decodificatore per la metodologia di scanning dell'eJPT: scegli TCP o UDP e confronta come una scansione deduce una porta aperta, chiusa o filtrata da sonda e risposta, e cosa osserva il difensore. Esplorativo, senza punteggi.
- **Workspace di assessment ed exploitation** — Esercizi eJPT offline e bilingui basati su fixture documentali. Il workspace di assessment genera un report di triage con provenienza; l’exploit workbench verifica prerequisiti e compatibilità di un modulo fittizio, simula payload inerti e una sessione read-only, mostra telemetria difensiva e verifica il rollback. Non genera codice exploit, comandi, socket o richieste esterne.
- **Workbench di audit host e rete** — Inventario bilingue su fixture Linux/Windows di interfacce, route, listener, postura di sistema, account sintetici e metadati credenziali redatti. Calcola digest SHA-256 reali sui record fixture minimizzati, registra origine e passaggi di custodia, consente trasferimenti allowlistati delle sole fixture in entrambe le direzioni e pulisce lo stato con teardown. Non usa file, password, hash o host reali, comandi o richieste di rete.
- **Cybersecurity (IDS/IPS)** — Riferimento sugli apparati difensivi (NIDS/NIPS/HIDS/HIPS/WIDS/WIPS/EDR) e la differenza tra **rilevare** (IDS) e **bloccare** (IPS).
- **Glossario di Rete** — Dizionario ricercabile di termini di rete e sicurezza.

Il menu in alto ha due voci: **Manuale** e un unico dropdown **Laboratori**, organizzato con quattro sottotitoli di area. La **ricerca rapida** (`Ctrl`/`⌘` + `K`) filtra i laboratori per nome, protocollo o argomento.

Ogni schermata è disponibile in **italiano e inglese**, commutabile con un click. Le preferenze (lingua, audio, velocità) vengono ricordate tra una sessione e l'altra.

Apri la **Guida** globale in testata per le istruzioni dell’applicazione. Il manuale offre due percorsi (CCNA ed eJPT), sezioni di dominio CCNA collassabili su desktop e un selettore compatto su mobile. Ogni argomento ha anche un **interruttore “studiato”** di tipo formativo che alimenta un conteggio «argomenti studiati» per capitolo: è il resoconto personale di ciò che lo studente ha già affrontato, non un punteggio, una soluzione o la simulazione di un esame. Quando esiste del progresso, l’indice dei capitoli mostra un **riepilogo «riprendi lo studio»** che somma gli argomenti studiati e porta direttamente al prossimo capitolo da riprendere. Il progresso di capitoli e argomenti resta nel browser corrente e condivide un unico azzeramento. Vedi [istruzioni del manuale e persistenza](docs/STUDY_MANUAL_HELP.md#italiano).

Studi per entrambe le certificazioni? Il **[percorso di studio](docs/STUDY_PATH.md#italiano)** ordina il manuale verso **CCNA 200-301** ed **eJPT**, con i prerequisiti espliciti che legano la metodologia offensiva alle fondamenta di networking.

## Stack tecnologico

TypeScript · React 19 · Vite 8 · Tailwind CSS 4 · Zustand (`persist`) · Motion · lucide-react · Web Audio API · Vitest.

## Avvio rapido

Richiede Node.js 22.22.2+ oppure 24.15+ (consigliato 24 LTS, vedi `.nvmrc`) e npm.

```bash
npm ci            # installa le versioni esatte di package-lock.json
npm run dev       # avvia solo su loopback: http://127.0.0.1:3000
npm run dev:network # abilita esplicitamente l'accesso dalla rete locale
npm run build     # build di produzione
npm test          # esegue i test (Vitest)
npm run test:coverage # test, report coverage della logica e soglie bloccanti
npm run test:e2e  # smoke test Playwright su Chromium contro la build di produzione
npm run typecheck # controllo dei tipi TypeScript
npm run format:check # verifica lo stile Prettier condiviso senza modificare file
npm run verify    # type-check, lint, test con coverage e build, come in CI
```

Esegui `npx playwright install chromium` una volta prima di `npm run test:e2e`.
Policy su dipendenze e audit: [docs/DEPENDENCIES.md](docs/DEPENDENCIES.md#-italiano).
Ambito, soglie e report coverage in CI: [docs/TEST_COVERAGE.md](docs/TEST_COVERAGE.md#italiano).
Smoke test end-to-end: [docs/E2E_TESTING.md](docs/E2E_TESTING.md#italiano).
Cataloghi UI tipizzati italiano/inglese: [docs/INTERNATIONALIZATION.md](docs/INTERNATIONALIZATION.md#italiano).
Token condivisi per colori, contrasto, tipografia, spaziatura, raggi e ombre: [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md#italiano).
Setup di contribuzione, convenzioni bilingui e checklist PR: [CONTRIBUTING.md](CONTRIBUTING.md#italiano).

`npm run dev` è il comando predefinito sicuro e non espone Vite agli altri dispositivi. `npm run dev:network` associa il server di sviluppo a tutte le interfacce: va usato solo quando serve l'accesso LAN, su una rete fidata e con un firewall host adeguato. Il server di sviluppo Vite non deve essere esposto pubblicamente né usato in produzione.

## Release verificabili

Le release da tag seguono il versionamento semantico e includono archivio applicativo deterministico, SBOM CycloneDX, checksum SHA-256 e attestazioni GitHub/Sigstore di provenienza e SBOM. Consulta il [changelog](CHANGELOG.md) e la [procedura di pubblicazione e verifica](docs/RELEASING.md#italiano).

## Competenze dimostrate

- Sviluppo front-end con **React 19 + TypeScript**, stato centralizzato (Zustand) e netta separazione dati/logica/UI.
- Una **macchina a stati** deterministica per incapsulamento/decapsulamento e logica pura e testabile (`src/lib`).
- **Internazionalizzazione** (IT/EN) senza librerie esterne, con attenzione all'accessibilità (skip link al contenuto principale, ricerca rapida con combobox ARIA, ricerca del glossario etichettata con conteggio live dei risultati, stati dei livelli OSI esposti come testo localizzato e `aria-pressed` (non solo colore), pulsante per copiare il link del lab corrente, affordance di scorrimento della navigazione su schermi stretti, focus, `aria`, riduzione animazioni).
- **Layout responsive** verificato a 390 px e 768 px: nessuno scorrimento orizzontale della pagina, tabelle di confronto che diventano schede su schermo stretto e codice CLI che resta monospaziato in un'area scorrevole dedicata.
- Igiene ingegneristica: **test unitari**, **CI** (type-check + test + build), nessuna dipendenza morta.
- Solide conoscenze di rete e sicurezza su tutti i 7 livelli OSI.

## Licenza e termini d'uso

Distribuito con [licenza GNU GPL-3.0](LICENSE). Il progetto può essere utilizzato,
studiato, modificato e ridistribuito mantenendo l'avviso di copyright e licenza.

---

© Chiara Berti — 2026

## Comunità e collaborazione

- [Come contribuire](CONTRIBUTING.md)
- [Codice di condotta](CODE_OF_CONDUCT.md)
- [Segnalazioni di sicurezza](SECURITY.md)
- [Accessibilità e limiti delle verifiche](ACCESSIBILITY.md)
- [Segnalare un problema o proporre un miglioramento](https://github.com/chiaraberti13/OSI-CYBER-EXPLORER/issues/new/choose)
- [Licenza del progetto](LICENSE)
