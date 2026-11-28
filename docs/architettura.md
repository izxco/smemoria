# Architettura Tecnica — Smemoria (Livello 0)

> [!NOTE]
> Documento di architettura del progetto universitario **Smemoria** (UNISA): proposta di prodotto digitale *Notion-like* pensata per **Smemoranda**. Poiché Smemoranda non è una software house B2B come Notion ma un brand consumer fisico, l'architettura scelta è **Livello 0 — 100% Local-First, Offline-First, Open Source e a costo infrastrutturale zero (OPEX ≈ 0 €)**, ospitata esclusivamente su **GitHub Pages**. *(Concept accademico indipendente, non affiliato all'azienda).*

---

## 1. Principi Architetturali (Livello 0)

* **Unico provider esterno:** **GitHub** (repository pubblico del codice + hosting statico gratuito via **GitHub Pages** con deploy automatico tramite **GitHub Actions**).
* **Zero Backend / Zero Server:** nessuna API esterna obbligatoria, nessun database cloud, nessun servizio di autenticazione a pagamento.
* **Piattaforma unica (PC + Tablet + Smartphone):** **Web App Responsive + PWA (Progressive Web App)** installabile in 1 click su schermata Home/Desktop e funzionante anche **offline**.
* **Privacy-First & Local-First:** tutti i dati dello studente risiedono localmente sul dispositivo tramite **IndexedDB** (`Dexie.js`), con funzione di **Esporta / Importa Backup (`.smemoria.json`)**.
* **Zero attrito in demo:** al primo avvio l'app si apre direttamente in **Modalità Studente Demo** pre-popolata (con possibilità di resettare o iniziare il proprio diario vuoto in 1 click).

---

## 2. Schema Architetturale

```mermaid
flowchart TD
    U["Studente (PC / Tablet / Smartphone)"] --> PWA["Smemoria Web App + PWA\n(React + TypeScript + Vite)"]

    subgraph Hosting["GitHub (Unico Provider - 0 €)"]
        REPO["GitHub Repository\n(Codice Open Source)"] --> GHA["GitHub Actions\n(Build & Deploy)"]
        GHA --> GHP["GitHub Pages\n(Static Hosting HTTPS)"]
    end

    GHP -. "Distribuisce asset statici" .-> PWA

    subgraph Modules["Moduli Open Source Client-Side"]
        M1["BlockNote\n(Appunti & Diario)"]
        M2["Excalidraw\n(Lavagna & Schizzi)"]
        M3["dnd-kit\n(Kanban Sessione)"]
        M4["TanStack Table + Recharts\n(Libretto Esami & Media)"]
        M5["Schedule-X\n(Calendario Lezioni/Appelli)"]
        M6["ts-fsrs\n(Flashcard Ripasso FSRS)"]
        M7["Orama + cmdk\n(Ricerca Ctrl+K)"]
        M8["WebLLM / Transformers.js\n(Smemo AI Locale WebGPU - Opzionale)"]
    end

    PWA --> Modules

    subgraph Storage["Persistenza 100% Locale"]
        IDB["IndexedDB via Dexie.js\n(Pagine, Esami, Kanban, Flashcard, Temi)"]
        JSON["Export / Import\n(.smemoria.json)"]
    end

    Modules --> IDB
    IDB <--> JSON
```

---

## 3. Stack Tecnico di Base

| Livello | Tecnologia | Licenza | Motivazione |
| :--- | :--- | :--- | :--- |
| **Framework UI** | React + TypeScript | MIT | Ecosistema standard per integrare rapidamente tutti i moduli open source scelti |
| **Build & Bundler** | Vite | MIT | Avvio immediato, build statica leggera perfetta per GitHub Pages |
| **Styling & Componenti** | Tailwind CSS + `shadcn/ui` + `lucide-react` | MIT / ISC | Personalizzazione rapida dei temi/copertine Smemoria e UI responsive |
| **Animazioni** | `motiondivision/motion` | MIT | Transizioni fluide e cambio copertina animato in stile app nativa |
| **Database Locale** | `dexie/Dexie.js` (su IndexedDB) | Apache-2.0 | Persistenza locale strutturata, veloce e capiente (centinaia di MB offline) |
| **PWA & Offline** | `vite-pwa/vite-plugin-pwa` | MIT | Installazione come app su Android, iOS, Windows e macOS + cache offline |
| **CI/CD & Hosting** | GitHub Actions + GitHub Pages | Gratis | Deploy automatico ad ogni push su `main`, HTTPS incluso |

---

## 4. Moduli Open Source Integrati

### 4.1 Core Workspace (v1)

| Funzione in Smemoria | Repo / Libreria | Licenza | Ruolo |
| :--- | :--- | :--- | :--- |
| **Appunti & Diario a blocchi** | `TypeCellOS/BlockNote` | MPL-2.0 | Editor Notion-like (`/comandi`, drag & drop blocchi, checklist, tabelle, codice, immagini) |
| **Lavagna & Schizzi** | `excalidraw/excalidraw` | MIT | Pagine disegnabili a mano libera per mappe concettuali e schemi in stile diario |
| **Piano Sessione Kanban** | `clauderic/dnd-kit` | MIT | Board drag & drop esami (*Da preparare / In corso / Prenotato / Superato*) |
| **Libretto Esami** | `TanStack/table` + `recharts/recharts` | MIT | Tabella voti/CFU con calcolo automatico media aritmetica, media ponderata, voto di laurea e grafici |
| **Calendario Lezioni & Appelli** | `schedule-x/schedule-x` | MIT | Vista settimanale/mensile per orario lezioni, appelli e scadenze |

### 4.2 Moduli all'Avanguardia (v1 + Beta)

| Funzione in Smemoria | Repo / Libreria | Licenza | Stato previsto |
| :--- | :--- | :--- | :--- |
| **Ricerca Istantanea (`Ctrl+K`)** | `oramasearch/orama` + `pacocoursey/cmdk` | Apache-2.0 / MIT | **v1** — Ricerca full-text client-side su tutte le pagine, esami e flashcard |
| **Flashcard Scientifiche (FSRS)** | `open-spaced-repetition/ts-fsrs` | MIT | **v1** — Ripetizione spaziata con algoritmo FSRS (erede moderno di Anki) |
| **Smemo AI Locale (WebGPU)** | `mlc-ai/web-llm` *(o `huggingface/transformers.js`)* | Apache-2.0 | **Beta (on-demand)** — Riassunto appunti e generazione domande d'esame 100% nel browser senza API key |
| **Collaborazione P2P (CRDT)** | `yjs/yjs` | MIT | **Roadmap v2** — Sync peer-to-peer via WebRTC senza server centrale |

---

## 5. Identità "Smemoria" (Layer Custom)

Oltre ai moduli open source, il layer applicativo custom conferisce l'identità del brand:
* **Dashboard "Oggi" (Diario del Giorno):** data corrente, *Citazione del giorno*, countdown al prossimo esame, nota rapida e Timer Pomodoro integrato.
* **Selettore "Copertina Smemo" (Temi in 1 click):** 4 palette grafiche intercambiabili ispirate alle copertine storiche (*Giallo Pop*, *Classic Blu*, *Dark Punk*, *Carta Avorio*).
* **Template Universitari pre-caricati:** *Libretto Esami*, *Piano Sessione Kanban*, *Diario delle Lezioni*, *Lavagna Ripasso*.
* **Portabilità Dati:** esportazione e importazione completa dell'intero workspace in un singolo file `.smemoria.json`.

---

## 6. Compatibilità Licenze e Trasparenza Open Source

Tutte le dipendenze selezionate utilizzano licenze open source permissive o weak-copyleft compatibili (**MIT**, **Apache-2.0**, **ISC**, **MPL-2.0**):
* Il codice di **Smemoria** può essere rilasciato sotto licenza **MIT**.
* Il repository includerà un file `NOTICE` con i crediti e i riferimenti ai progetti open source integrati.
* In `README.md` e nel footer dell'app sarà presente il disclaimer accademico (*concept open source universitario non affiliato al marchio registrato Smemoranda*).

---

## 7. Roadmap Evoluzione (Post-v1)

* **v1.0 (Livello 0 — GitHub Pages):** Workspace completo Local-First + PWA + Moduli core + Ricerca `Ctrl+K` + Flashcard FSRS + Export/Import JSON.
* **v1.5 (Edge AI):** Attivazione on-demand di *Smemo AI Locale* via WebGPU (`web-llm`) per riassunti e quiz d'esame offline.
* **v2.0 (Ibrido Opzionale):** Sync cloud facoltativo (*Smemo+ Cloud* su Supabase/Cloudflare D1) o collaborazione P2P via `yjs` + `y-webrtc`, mantenendo sempre gratuito e funzionante il nucleo Livello 0.
