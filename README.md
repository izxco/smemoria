# Smemor*ia* — Diario Universitario Digitale (Livello 0)

> **PROCRASTINATORE SERIALE? TI AIUTIAMO NOI!**
> Il diario universitario digitale **open source, Local-First, Privacy-First e a costo infrastrutturale zero (0 €)**, pensato per gli studenti su PC, Tablet e Smartphone (PWA).

**Live Demo (GitHub Pages):** https://izxco.github.io/smemoria/ · **Repository:** https://github.com/izxco/smemoria · [![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24637896.svg)](https://doi.org/10.5281/zenodo.24637896)

---

## Prova Smemoria subito dal telefono (QR Code per Slide & Aula)

Inquadra il QR Code per aprire subito **Smemoria** sul tuo smartphone (e installarla come PWA offline in 1 click, senza login):

<p align="center">
  <a href="https://izxco.github.io/smemoria/">
    <img src="docs/assets/qr-smemoria.png" alt="QR Code Live Demo Smemoria" width="210" />
  </a>
</p>

*(Versioni ad alta risoluzione pronte per le slide in [`docs/assets/qr-smemoria.png`](docs/assets/qr-smemoria.png) e vettoriale [`docs/assets/qr-smemoria.svg`](docs/assets/qr-smemoria.svg)).*

---

## Anteprima dell'App (Demo Economia · 90 / 180 CFU)

### 1. Home Diario · Carosello Funzioni & Header UNISA
![Home Smemoria con carosello funzioni e header UNISA](docs/assets/screen-home.png)

### 2. Libretto Esami · Media Ponderata, Proiezione Laurea & Grafici
![Libretto Esami Economia con 90/180 CFU e andamento voti](docs/assets/screen-libretto.png)

### 3. App-unti Perfetti · Editor a Blocchi Stile Notion (`BlockNote`)
![App-unti Smemoria con editor BlockNote](docs/assets/screen-appunti.png)

---

## Cos'è Smemoria (Progetto Universitario per Smemoranda)

**Smemoria** è un progetto universitario sviluppato presso l'**Università degli Studi di Salerno (UNISA)** — corso di Economia (Docente di riferimento: **Prof. Luca Carrubbo** · Main Contributor: **Giuseppe Izzo** — [ORCID `0009-0002-2622-5964`](https://orcid.org/0009-0002-2622-5964) — insieme ad altri studenti del corso) — per la **creazione di un prodotto digitale pensato per Smemoranda**.

> **Perché Local-First, gratuita e open source?**
> **Smemoranda non è una software house B2B come Notion, ma un brand consumer fisico.** Per un brand con questo posizionamento, un'app **Local-First, gratuita e open source** (OPEX ≈ 0 €) è la scelta strategicamente più sostenibile: estende il ciclo di vita del cliente anche all'università (19–26 anni), abilita logiche *Phygital* con il cartaceo e genera marketing organico senza costi infrastrutturali.
> *(Nota: progetto accademico indipendente creato come proposta di prodotto per Smemoranda; non siamo l'azienda e il progetto non è affiliato né approvato dal marchio registrato).*

L'app unisce in un'unica web app installabile (PWA) i migliori moduli open source client-side:

* **Oggi · Diario:** presentazione del progetto, carosello grande della demo e delle funzioni, tutti i payoff ufficiali del brand, bacheca post-it *"Scrivi!"*, **Timer Pomodoro** e pulsanti 1-click **Svuota Demo / Ri-riempi Demo**.
* **App-unti Perfetti (`BlockNote`):** editor a blocchi stile Notion con `/comandi`, checklist, tabelle ed export `.md`.
* **Lavagna & Schizzi (`Excalidraw`):** pagine da scarabocchiare a mano libera per Business Model, 5 Forze di Porter e schemi.
* **Sessione Kanban (`dnd-kit`):** board drag & drop (*Da preparare / In corso / Prenotato / Superato*) sincronizzata con il Libretto.
* **Libretto Esami (`TanStack Table` + `Recharts`):** media aritmetica, media ponderata automatica, progresso CFU, simulatore del prossimo voto, proiezione base di laurea e grafico andamento.
* **Calendario Appelli (`Schedule-X`):** vista settimanale, mensile, giornaliera e lista per lezioni, studio e appelli.
* **Flashcard Scientifiche (`ts-fsrs`):** algoritmo di ripetizione spaziata FSRS (erede moderno di Anki).
* **Ricerca Istantanea `Ctrl+K` (`Orama` + `cmdk`):** ricerca full-text client-side su tutto il diario.
* **4 Copertine Smemo + Backup `.smemoria.json`:** cambio tema in 1 click e portabilità totale dei dati senza server esterni (OPEX ≈ 0 €).

---

## Avvio in Locale (2 minuti)

```bash
npm install --legacy-peer-deps
npm run dev
```

Per compilare la build statica + PWA pronta per **GitHub Pages**:

```bash
npm run build
npm run preview
```

---

## Documentazione di Progetto (`docs/`)

* [`docs/posizionamento.md`](docs/posizionamento.md) — Modello di valore economico (OPEX ≈ 0 €, LTV, Phygital, Earned Media, Freemium v2)
* [`docs/architettura.md`](docs/architettura.md) — Architettura tecnica Livello 0, diagramma Mermaid e stack open source
* [`docs/branding.md`](docs/branding.md) — Linee guida ufficiali di brand, palette (`#006dff`, `#fdbd21`, `#ee4239`), tipografia e tone of voice
* [`docs/assets/`](docs/assets/) — QR Code ad alta risoluzione (PNG + SVG) e screenshot live per presentazioni

---

## Licenza & Disclaimer

Rilasciato sotto licenza **MIT** — vedi [`LICENSE`](LICENSE) e [`NOTICE`](NOTICE) per i crediti ai progetti open source integrati.

> **Disclaimer accademico:** *Smemoria* è un concept universitario open source realizzato a scopo didattico/dimostrativo e non è affiliato né sponsorizzato dal marchio registrato Smemoranda.
