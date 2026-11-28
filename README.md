# Smemor*ia* — Diario Universitario Digitale (Livello 0)

> **PROCRASTINATORE SERIALE? TI AIUTIAMO NOI!**
> Il diario universitario digitale **open source, Local-First, Privacy-First e a costo infrastrutturale zero (0 €)**, pensato per gli studenti su PC, Tablet e Smartphone (PWA).

**Live Demo (GitHub Pages):** https://izxco.github.io/smemoria/ · **Repository:** https://github.com/izxco/smemoria

---

## Cos'è Smemoria

**Smemoria** è un concept accademico che trasporta lo spirito pop e irriverente del diario scolastico italiano nel mondo universitario digitale, unendo in un'unica web app installabile i migliori moduli open source client-side:

* **Oggi · Diario del Giorno:** frasi irriverenti ufficiali, countdown al prossimo appello, bacheca post-it *"Scrivi!"* e **Timer Pomodoro** integrato.
* **App-unti Perfetti (`BlockNote`):** editor a blocchi stile Notion con `/comandi`, checklist, codice, tabelle ed export `.md`.
* **Lavagna & Schizzi (`Excalidraw`):** pagine da scarabocchiare a mano libera per grafi, schemi e mappe concettuali.
* **Sessione Kanban (`dnd-kit`):** board drag & drop (*Da preparare / In corso / Prenotato / Superato*) sincronizzata con il Libretto.
* **Libretto Esami (`TanStack Table` + `Recharts`):** media aritmetica, media ponderata automatica, progresso CFU, simulatore del prossimo voto, proiezione base di laurea e grafico andamento.
* **Calendario Appelli (`Schedule-X`):** vista settimanale, mensile, giornaliera e lista per lezioni, studio e appelli.
* **Flashcard Scientifiche (`ts-fsrs`):** algoritmo di ripetizione spaziata FSRS (erede moderno di Anki).
* **Ricerca Istantanea `Ctrl+K` (`Orama` + `cmdk`):** ricerca full-text client-side su tutto il diario.
* **4 Copertine Smemo + Backup `.smemoria.json`:** cambio tema in 1 click e portabilità totale dei dati senza server esterni.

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

## Deploy Gratuito su GitHub Pages (0 €)

Il repository include già il workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml):
1. Carica il progetto su un repository GitHub pubblico (branch `main`).
2. Vai in **Settings → Pages → Build and deployment → Source** e seleziona **GitHub Actions**.
3. Ad ogni push su `main`, Smemoria verrà compilata e pubblicata online automaticamente con HTTPS e supporto PWA offline.

---

## Documentazione di Progetto (`docs/`)

* [`docs/posizionamento.md`](docs/posizionamento.md) — Modello di valore economico (OPEX ≈ 0 €, LTV, Phygital, Earned Media, Freemium v2)
* [`docs/architettura.md`](docs/architettura.md) — Architettura tecnica Livello 0, diagramma Mermaid e stack open source
* [`docs/branding.md`](docs/branding.md) — Linee guida ufficiali di brand, palette (`#006dff`, `#fdbd21`, `#ee4239`), tipografia e tone of voice

---

## Licenza & Disclaimer

Rilasciato sotto licenza **MIT** — vedi [`LICENSE`](LICENSE) e [`NOTICE`](NOTICE) per i crediti ai progetti open source integrati.

> **Disclaimer accademico:** *Smemoria* è un concept universitario open source realizzato a scopo didattico/dimostrativo e non è affiliato né sponsorizzato dal marchio registrato Smemoranda.
