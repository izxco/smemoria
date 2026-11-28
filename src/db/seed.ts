import { createEmptyCard } from 'ts-fsrs';
import { db } from './database';
import type {
  CalendarEventItem,
  ExamItem,
  FlashcardItem,
  NotePage,
  QuickNoteItem,
  WhiteboardDoc,
} from './types';

export const CURRENT_SEED_VERSION = '2-economia-unisa';

function addDaysIso(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createDemoNotes(): NotePage[] {
  const now = Date.now();
  const welcomeBlocks = [
    {
      type: 'heading',
      props: { level: 2 },
      content: 'Benvenuto in Smemoria · Profilo Economia (90 / 180 CFU)',
    },
    {
      type: 'paragraph',
      content:
        'Questa è la demo pre-caricata per uno studente di Economia a metà del percorso triennale (Università degli Studi di Salerno). Digita "/" su una riga vuota per aggiungere titoli, checklist, tabelle o blocchi di codice. Dalla Home puoi svuotare la demo o ri-riempirla in 1 click!',
    },
    {
      type: 'heading',
      props: { level: 3 },
      content: 'Checklist sopravvivenza sessione di Economia',
    },
    {
      type: 'checkListItem',
      props: { checked: true },
      content: 'Raggiungere quota 90 CFU (metà triennale superata!)',
    },
    {
      type: 'checkListItem',
      props: { checked: true },
      content: 'Preparare l’analisi di valore economico Phygital per Marketing',
    },
    {
      type: 'checkListItem',
      props: { checked: false },
      content: 'Completare gli esercizi su VAN, TIR e WACC per Finanza Aziendale',
    },
    {
      type: 'checkListItem',
      props: { checked: false },
      content: 'Ripassare 10 flashcard FSRS prima dell’appello con il Prof. Carrubbo',
    },
  ];

  const marketingBlocks = [
    {
      type: 'heading',
      props: { level: 2 },
      content: 'Marketing & Brand Management — Strategia Phygital & LTV',
    },
    {
      type: 'paragraph',
      content:
        'Nel caso studio di un brand storico di cartoleria come Smemoranda, il vero valore economico del digitale non è vendere abbonamenti SaaS, ma estendere il Customer Lifetime Value (LTV) evitando il drop-off degli studenti a 19 anni.',
    },
    {
      type: 'bulletListItem',
      content: 'OPEX ≈ 0 €: l’architettura Local-First azzera i costi server e il rischio GDPR.',
    },
    {
      type: 'bulletListItem',
      content: 'Ponte Phygital: QR Code sui quaderni cartacei che sbloccano temi e sticker digitali.',
    },
    {
      type: 'bulletListItem',
      content: 'Earned Media: open source + privacy-first generano passaparola organico tra universitari.',
    },
    {
      type: 'heading',
      props: { level: 3 },
      content: 'Domande probabili all’orale (Prof. Carrubbo)',
    },
    {
      type: 'numberedListItem',
      content: 'Come cambia la co-creazione di valore nella Service-Dominant Logic (S-D Logic)?',
    },
    {
      type: 'numberedListItem',
      content: 'Come integrare prodotto fisico e piattaforma digitale senza cannibalizzare le vendite?',
    },
  ];

  const finanzaBlocks = [
    {
      type: 'heading',
      props: { level: 2 },
      content: 'Finanza Aziendale — Scheda Formule VAN, TIR e WACC',
    },
    {
      type: 'paragraph',
      content:
        'Riassunto operativo per la prova scritta di Finanza Aziendale: criteri di valutazione degli investimenti e costo medio ponderato del capitale.',
    },
    {
      type: 'bulletListItem',
      content: 'VAN (NPV) = Σ [CF_t / (1 + k)^t] - I_0 → Accetta il progetto se VAN > 0.',
    },
    {
      type: 'bulletListItem',
      content: 'TIR (IRR): tasso di attualizzazione che rende il VAN esattamente uguale a 0.',
    },
    {
      type: 'bulletListItem',
      content: 'WACC = (E / V) · Re + (D / V) · Rd · (1 - Tc) → Include lo scudo fiscale del debito.',
    },
  ];

  const egiBlocks = [
    {
      type: 'heading',
      props: { level: 2 },
      content: 'Economia e Gestione delle Imprese — 5 Forze di Porter & ASV',
    },
    {
      type: 'paragraph',
      content:
        'L’attrattività strutturale di un settore dipende dall’equilibrio di 5 forze competitive, da leggere insieme all’Approccio Sistemico Vitale (ASV) per comprendere le relazioni tra impresa e sovrasistemi.',
    },
    {
      type: 'bulletListItem',
      content: 'Rivalità tra concorrenti esistenti e minaccia di nuovi entranti.',
    },
    {
      type: 'bulletListItem',
      content: 'Potere contrattuale dei fornitori e dei clienti.',
    },
    {
      type: 'bulletListItem',
      content: 'Minaccia di prodotti sostitutivi (es. app digitali vs agenda cartacea).',
    },
  ];

  return [
    {
      id: 'note-welcome',
      title: 'Guida rapida · Studente di Economia',
      emoji: '💡',
      course: 'Generale · UNISA',
      blocksJson: JSON.stringify(welcomeBlocks),
      plainText:
        'Benvenuto in Smemoria Profilo Economia 90 180 CFU Università degli Studi di Salerno Marketing Finanza Aziendale VAN TIR WACC Prof Carrubbo.',
      pinned: true,
      createdAt: now - 86400000 * 4,
      updatedAt: now - 1000 * 60 * 10,
    },
    {
      id: 'note-marketing',
      title: 'Marketing — Phygital, LTV & S-D Logic',
      emoji: '📈',
      course: 'Marketing & Brand Management',
      blocksJson: JSON.stringify(marketingBlocks),
      plainText:
        'Marketing Brand Management Strategia Phygital Customer Lifetime Value LTV OPEX Local-First Earned Media Service-Dominant Logic Prof Carrubbo.',
      pinned: true,
      createdAt: now - 86400000 * 3,
      updatedAt: now - 1000 * 60 * 40,
    },
    {
      id: 'note-finanza',
      title: 'Finanza Aziendale — VAN, TIR & WACC',
      emoji: '💰',
      course: 'Finanza Aziendale',
      blocksJson: JSON.stringify(finanzaBlocks),
      plainText:
        'Finanza Aziendale formule VAN NPV TIR IRR WACC costo medio ponderato capitale scudo fiscale debito valutazione investimenti.',
      pinned: false,
      createdAt: now - 86400000 * 2,
      updatedAt: now - 1000 * 60 * 90,
    },
    {
      id: 'note-egi',
      title: 'EGI — 5 Forze di Porter & Approccio Sistemico',
      emoji: '🏛️',
      course: 'Economia e Gestione delle Imprese',
      blocksJson: JSON.stringify(egiBlocks),
      plainText:
        'Economia e Gestione delle Imprese 5 Forze di Porter Approccio Sistemico Vitale ASV concorrenti fornitori clienti prodotti sostitutivi.',
      pinned: false,
      createdAt: now - 86400000,
      updatedAt: now - 1000 * 60 * 150,
    },
  ];
}

/**
 * Piano di studi Economia Triennale (180 CFU) a metà percorso esatta:
 * - 11 esami superati = 90 CFU (50% esatto, media ponderata ~27.83)
 * - 5 esami attivi tra Da preparare, In corso e Prenotato (42 CFU)
 */
export function createDemoExams(): ExamItem[] {
  const now = Date.now();
  return [
    // --- ESAMI ATTIVI IN SESSIONE (2° anno · 2° sem / 3° anno) ---
    {
      id: 'exam-eco-1',
      name: 'Marketing & Brand Management',
      professor: 'Prof. Luca Carrubbo',
      cfu: 9,
      semester: '2° Anno · 2° Sem',
      status: 'booked',
      grade: null,
      cumLaude: false,
      examDate: addDaysIso(5),
      priority: 'high',
      notes: 'Presentazione caso studio Smemoria (Phygital, LTV e OPEX ≈ 0 €).',
      order: 0,
      updatedAt: now,
    },
    {
      id: 'exam-eco-2',
      name: 'Economia e Gestione delle Imprese',
      professor: 'Prof. Luca Carrubbo',
      cfu: 9,
      semester: '2° Anno · 2° Sem',
      status: 'studying',
      grade: null,
      cumLaude: false,
      examDate: addDaysIso(14),
      priority: 'high',
      notes: 'Ripassare Service-Dominant Logic, ASV e vantaggio competitivo.',
      order: 0,
      updatedAt: now,
    },
    {
      id: 'exam-eco-3',
      name: 'Finanza Aziendale',
      professor: 'Prof. De Santis',
      cfu: 9,
      semester: '2° Anno · 2° Sem',
      status: 'studying',
      grade: null,
      cumLaude: false,
      examDate: addDaysIso(22),
      priority: 'medium',
      notes: 'Esercizi su VAN, TIR, CAPM e leva finanziaria (Modigliani-Miller).',
      order: 1,
      updatedAt: now,
    },
    {
      id: 'exam-eco-4',
      name: 'Politica Economica',
      professor: 'Prof. Esposito',
      cfu: 9,
      semester: '3° Anno · 1° Sem',
      status: 'todo',
      grade: null,
      cumLaude: false,
      examDate: addDaysIso(34),
      priority: 'medium',
      notes: 'Modello IS-LM, politica monetaria BCE e gestione inflazione.',
      order: 0,
      updatedAt: now,
    },
    {
      id: 'exam-eco-5',
      name: 'Economia degli Intermediari Finanziari',
      professor: 'Prof.ssa Lombardi',
      cfu: 6,
      semester: '3° Anno · 1° Sem',
      status: 'todo',
      grade: null,
      cumLaude: false,
      examDate: addDaysIso(42),
      priority: 'low',
      notes: 'Sistema bancario, vigilanza prudenziale e mercati obbligazionari.',
      order: 1,
      updatedAt: now,
    },

    // --- 11 ESAMI SUPERATI = 90 CFU ESATTI (METÀ PERCORSO TRIENNALE) ---
    {
      id: 'exam-eco-p1',
      name: 'Economia Aziendale',
      professor: 'Prof. Russo',
      cfu: 9,
      semester: '1° Anno · 1° Sem',
      status: 'passed',
      grade: 29,
      cumLaude: false,
      examDate: addDaysIso(-490),
      priority: 'low',
      notes: 'Partita doppia, equilibrio economico-finanziario e bilancio.',
      order: 0,
      updatedAt: now,
    },
    {
      id: 'exam-eco-p2',
      name: 'Matematica Generale',
      professor: 'Prof. Ferri',
      cfu: 9,
      semester: '1° Anno · 1° Sem',
      status: 'passed',
      grade: 25,
      cumLaude: false,
      examDate: addDaysIso(-465),
      priority: 'low',
      notes: 'Studio di funzione, matrici e ottimizzazione vincolata.',
      order: 1,
      updatedAt: now,
    },
    {
      id: 'exam-eco-p3',
      name: 'Diritto Privato',
      professor: 'Prof.ssa Romano',
      cfu: 9,
      semester: '1° Anno · 1° Sem',
      status: 'passed',
      grade: 28,
      cumLaude: false,
      examDate: addDaysIso(-440),
      priority: 'low',
      notes: 'Obbligazioni, contratti e responsabilità civile.',
      order: 2,
      updatedAt: now,
    },
    {
      id: 'exam-eco-p4',
      name: 'Microeconomia',
      professor: 'Prof. Greco',
      cfu: 9,
      semester: '1° Anno · 2° Sem',
      status: 'passed',
      grade: 27,
      cumLaude: false,
      examDate: addDaysIso(-355),
      priority: 'low',
      notes: 'Scelta del consumatore, elasticità, monopolio e oligopolio.',
      order: 3,
      updatedAt: now,
    },
    {
      id: 'exam-eco-p5',
      name: 'Storia Economica',
      professor: 'Prof. Marino',
      cfu: 6,
      semester: '1° Anno · 2° Sem',
      status: 'passed',
      grade: 30,
      cumLaude: true,
      examDate: addDaysIso(-330),
      priority: 'low',
      notes: 'Dalle rivoluzioni industriali all’integrazione economica europea.',
      order: 4,
      updatedAt: now,
    },
    {
      id: 'exam-eco-p6',
      name: 'Lingua Inglese per il Business',
      professor: 'Prof.ssa Vitale',
      cfu: 6,
      semester: '1° Anno · 2° Sem',
      status: 'passed',
      grade: 30,
      cumLaude: false,
      examDate: addDaysIso(-310),
      priority: 'low',
      notes: 'Business communication & financial reports (livello B2).',
      order: 5,
      updatedAt: now,
    },
    {
      id: 'exam-eco-p7',
      name: 'Ragioneria Generale e Applicata',
      professor: 'Prof. Conti',
      cfu: 9,
      semester: '2° Anno · 1° Sem',
      status: 'passed',
      grade: 30,
      cumLaude: false,
      examDate: addDaysIso(-185),
      priority: 'low',
      notes: 'Principi OIC/IAS-IFRS e analisi per indici ROE/ROI.',
      order: 6,
      updatedAt: now,
    },
    {
      id: 'exam-eco-p8',
      name: 'Statistica Economica',
      professor: 'Prof. Gallo',
      cfu: 9,
      semester: '2° Anno · 1° Sem',
      status: 'passed',
      grade: 26,
      cumLaude: false,
      examDate: addDaysIso(-165),
      priority: 'low',
      notes: 'Inferenza statistica, regressione lineare e test di ipotesi.',
      order: 7,
      updatedAt: now,
    },
    {
      id: 'exam-eco-p9',
      name: 'Macroeconomia',
      professor: 'Prof.ssa Moretti',
      cfu: 9,
      semester: '2° Anno · 1° Sem',
      status: 'passed',
      grade: 28,
      cumLaude: false,
      examDate: addDaysIso(-140),
      priority: 'low',
      notes: 'PIL, disoccupazione, curva di Phillips e modello AD-AS.',
      order: 8,
      updatedAt: now,
    },
    {
      id: 'exam-eco-p10',
      name: 'Diritto Commerciale',
      professor: 'Prof. Ferrara',
      cfu: 9,
      semester: '2° Anno · 1° Sem',
      status: 'passed',
      grade: 27,
      cumLaude: false,
      examDate: addDaysIso(-95),
      priority: 'low',
      notes: 'Società di persone, S.p.A., S.r.l. e crisi d’impresa.',
      order: 9,
      updatedAt: now,
    },
    {
      id: 'exam-eco-p11',
      name: 'Organizzazione Aziendale',
      professor: 'Prof.ssa Rinaldi',
      cfu: 6,
      semester: '2° Anno · 1° Sem',
      status: 'passed',
      grade: 29,
      cumLaude: false,
      examDate: addDaysIso(-70),
      priority: 'low',
      notes: 'Strutture funzionali, divisionali, a matrice e leadership.',
      order: 10,
      updatedAt: now,
    },
  ];
}

export function createDemoWhiteboards(): WhiteboardDoc[] {
  const now = Date.now();
  const demoScene = {
    elements: [
      {
        id: 'box-1',
        type: 'rectangle',
        x: 80,
        y: 70,
        width: 340,
        height: 90,
        angle: 0,
        strokeColor: '#006dff',
        backgroundColor: '#dbeafe',
        fillStyle: 'hachure',
        strokeWidth: 2,
        strokeStyle: 'solid',
        roughness: 1,
        opacity: 100,
        groupIds: [],
        roundness: { type: 3 },
        seed: 101,
        version: 1,
        versionNonce: 101,
        isDeleted: false,
        boundElements: null,
        updated: now,
        link: null,
        locked: false,
      },
      {
        id: 'txt-1',
        type: 'text',
        x: 108,
        y: 102,
        width: 285,
        height: 28,
        angle: 0,
        strokeColor: '#006dff',
        backgroundColor: 'transparent',
        fillStyle: 'solid',
        strokeWidth: 2,
        strokeStyle: 'solid',
        roughness: 1,
        opacity: 100,
        groupIds: [],
        roundness: null,
        seed: 102,
        version: 1,
        versionNonce: 102,
        isDeleted: false,
        boundElements: null,
        updated: now,
        link: null,
        locked: false,
        text: 'VALORE ECONOMICO SMEMORIA',
        fontSize: 18,
        fontFamily: 1,
        textAlign: 'center',
        verticalAlign: 'middle',
        baseline: 18,
        containerId: null,
        originalText: 'VALORE ECONOMICO SMEMORIA',
        autoResize: true,
        lineHeight: 1.25,
      },
      {
        id: 'box-2',
        type: 'rectangle',
        x: 40,
        y: 220,
        width: 190,
        height: 75,
        angle: 0,
        strokeColor: '#b45309',
        backgroundColor: '#fef08a',
        fillStyle: 'hachure',
        strokeWidth: 2,
        strokeStyle: 'solid',
        roughness: 1,
        opacity: 100,
        groupIds: [],
        roundness: { type: 3 },
        seed: 103,
        version: 1,
        versionNonce: 103,
        isDeleted: false,
        boundElements: null,
        updated: now,
        link: null,
        locked: false,
      },
      {
        id: 'txt-2',
        type: 'text',
        x: 62,
        y: 245,
        width: 145,
        height: 25,
        angle: 0,
        strokeColor: '#0f172a',
        backgroundColor: 'transparent',
        fillStyle: 'solid',
        strokeWidth: 2,
        strokeStyle: 'solid',
        roughness: 1,
        opacity: 100,
        groupIds: [],
        roundness: null,
        seed: 104,
        version: 1,
        versionNonce: 104,
        isDeleted: false,
        boundElements: null,
        updated: now,
        link: null,
        locked: false,
        text: 'LTV 19-26 anni',
        fontSize: 16,
        fontFamily: 1,
        textAlign: 'center',
        verticalAlign: 'middle',
        baseline: 16,
        containerId: null,
        originalText: 'LTV 19-26 anni',
        autoResize: true,
        lineHeight: 1.25,
      },
      {
        id: 'box-3',
        type: 'rectangle',
        x: 260,
        y: 220,
        width: 210,
        height: 75,
        angle: 0,
        strokeColor: '#ee4239',
        backgroundColor: '#fee2e2',
        fillStyle: 'hachure',
        strokeWidth: 2,
        strokeStyle: 'solid',
        roughness: 1,
        opacity: 100,
        groupIds: [],
        roundness: { type: 3 },
        seed: 105,
        version: 1,
        versionNonce: 105,
        isDeleted: false,
        boundElements: null,
        updated: now,
        link: null,
        locked: false,
      },
      {
        id: 'txt-3',
        type: 'text',
        x: 280,
        y: 245,
        width: 170,
        height: 25,
        angle: 0,
        strokeColor: '#991b1b',
        backgroundColor: 'transparent',
        fillStyle: 'solid',
        strokeWidth: 2,
        strokeStyle: 'solid',
        roughness: 1,
        opacity: 100,
        groupIds: [],
        roundness: null,
        seed: 106,
        version: 1,
        versionNonce: 106,
        isDeleted: false,
        boundElements: null,
        updated: now,
        link: null,
        locked: false,
        text: 'Phygital + OPEX 0€',
        fontSize: 16,
        fontFamily: 1,
        textAlign: 'center',
        verticalAlign: 'middle',
        baseline: 16,
        containerId: null,
        originalText: 'Phygital + OPEX 0€',
        autoResize: true,
        lineHeight: 1.25,
      },
    ],
    appState: { viewBackgroundColor: '#ffffff' },
  };

  return [
    {
      id: 'wb-concept',
      title: 'Business Model & Valore Phygital — Smemoria',
      course: 'Marketing & Brand Management',
      sceneJson: JSON.stringify(demoScene),
      updatedAt: now - 3600000,
    },
    {
      id: 'wb-porter',
      title: 'Schema 5 Forze di Porter & Catena del Valore',
      course: 'Economia e Gestione delle Imprese',
      sceneJson: JSON.stringify({ elements: [], appState: { viewBackgroundColor: '#ffffff' } }),
      updatedAt: now - 7200000,
    },
  ];
}

export function createDemoCalendarEvents(): CalendarEventItem[] {
  return [
    {
      id: 'evt-1',
      title: 'Lezione: Marketing & Brand Management',
      start: `${addDaysIso(0)} 10:00`,
      end: `${addDaysIso(0)} 12:00`,
      category: 'lezione',
      location: 'Campus Fisciano · Edificio D2',
      description: 'Prof. Luca Carrubbo — Casi di strategia Phygital e co-creazione di valore.',
    },
    {
      id: 'evt-2',
      title: 'Pomodoro Studio: Esercizi VAN & WACC',
      start: `${addDaysIso(0)} 15:00`,
      end: `${addDaysIso(0)} 17:00`,
      category: 'studio',
      location: 'Biblioteca Polo Umanistico UNISA',
      description: '3 cicli da 25 minuti + ripasso flashcard Finanza Aziendale.',
    },
    {
      id: 'evt-3',
      title: 'Lezione: Finanza Aziendale',
      start: `${addDaysIso(1)} 09:00`,
      end: `${addDaysIso(1)} 11:00`,
      category: 'lezione',
      location: 'Campus Fisciano · Aula 12',
      description: 'Struttura finanziaria ottimale e teoremi di Modigliani-Miller.',
    },
    {
      id: 'evt-4',
      title: 'Scadenza consegna Case Study Smemoria',
      start: `${addDaysIso(3)} 18:00`,
      end: `${addDaysIso(3)} 19:00`,
      category: 'scadenza',
      location: 'Portale eLearning UNISA',
      description: 'Caricare deck posizionamento + link demo live GitHub Pages.',
    },
    {
      id: 'evt-5',
      title: 'APPELLO: Marketing & Brand Management',
      start: `${addDaysIso(5)} 09:30`,
      end: `${addDaysIso(5)} 12:30`,
      category: 'appello',
      location: 'Campus Fisciano · Aula DISA-MIS',
      description: 'Esame orale + discussione progetto con il Prof. Luca Carrubbo.',
    },
  ];
}

export function createDemoFlashcards(): FlashcardItem[] {
  const now = Date.now();
  const baseCard = () => JSON.stringify(createEmptyCard(new Date(now - 60000)));
  return [
    {
      id: 'fc-eco-1',
      deck: 'Marketing',
      front: 'Cos’è il Customer Lifetime Value (LTV) e perché conta per un brand consumer?',
      back: 'È il valore economico netto che un cliente genera lungo tutta la relazione con il brand. Estendere la retention dai 19 ai 26 anni moltiplica l’LTV senza costi di nuova acquisizione.',
      cardJson: baseCard(),
      dueAt: now - 60000,
      createdAt: now - 86400000,
    },
    {
      id: 'fc-eco-2',
      deck: 'Marketing',
      front: 'Qual è il principio cardine della Service-Dominant Logic (S-D Logic)?',
      back: 'Il valore non è incorporato nel bene fisico dal produttore, ma viene co-creato nell’uso insieme al cliente attraverso lo scambio di servizio e competenze.',
      cardJson: baseCard(),
      dueAt: now - 55000,
      createdAt: now - 86400000,
    },
    {
      id: 'fc-eco-3',
      deck: 'Finanza Aziendale',
      front: 'Qual è la regola decisionale del VAN (Valore Attuale Netto)?',
      back: 'Un investimento crea valore per gli azionisti e va accettato quando VAN > 0, ossia quando il valore attuale dei flussi di cassa attesi supera l’esborso iniziale.',
      cardJson: baseCard(),
      dueAt: now - 50000,
      createdAt: now - 86400000,
    },
    {
      id: 'fc-eco-4',
      deck: 'Finanza Aziendale',
      front: 'Cosa rappresenta il WACC e perché il debito riduce il costo del capitale?',
      back: 'Il WACC è il costo medio ponderato di capitale proprio (Equity) e debito. Gli interessi passivi sono deducibili fiscalmente, generando uno scudo fiscale (1 - Tc).',
      cardJson: baseCard(),
      dueAt: now - 40000,
      createdAt: now - 86400000,
    },
    {
      id: 'fc-eco-5',
      deck: 'Ragioneria & Bilancio',
      front: 'Qual è la differenza tra ROE e ROI nell’analisi di bilancio?',
      back: 'Il ROI (Reddito Operativo / Capitale Investito) misura la redditività della gestione caratteristica; il ROE (Utile Netto / Patrimonio Netto) misura il rendimento per i soci.',
      cardJson: baseCard(),
      dueAt: now - 30000,
      createdAt: now - 86400000,
    },
    {
      id: 'fc-eco-6',
      deck: 'Economia & Gestione Imprese',
      front: 'Quali sono le 5 Forze Competitive di Michael Porter?',
      back: '1) Rivalità tra concorrenti esistenti, 2) Minaccia nuovi entranti, 3) Potere dei fornitori, 4) Potere dei clienti, 5) Minaccia di prodotti sostitutivi.',
      cardJson: baseCard(),
      dueAt: now - 20000,
      createdAt: now - 86400000,
    },
  ];
}

export function createDemoQuickNotes(): QuickNoteItem[] {
  const now = Date.now();
  return [
    {
      id: 'qn-1',
      text: 'Prenotare appello di Marketing (Prof. Carrubbo) su Esse3 UNISA entro giovedì!',
      color: 'yellow',
      done: false,
      createdAt: now - 300000,
    },
    {
      id: 'qn-2',
      text: 'Rifare gli esercizi sul WACC e sul bilancio riclassificato prima del tutorato',
      color: 'yellow',
      done: false,
      createdAt: now - 200000,
    },
    {
      id: 'qn-3',
      text: 'Quota 90 / 180 CFU raggiunta: metà triennale di Economia in tasca! 🎓',
      color: 'blue',
      done: true,
      createdAt: now - 100000,
    },
  ];
}

export async function ensureSeeded(): Promise<void> {
  const [seedVer, demoState] = await Promise.all([
    db.settings.get('seedVersion'),
    db.settings.get('demoState'),
  ]);

  // Se l'utente ha svuotato volontariamente la demo, rispettiamo la sua scelta
  if (demoState?.value === 'empty' && seedVer?.value === CURRENT_SEED_VERSION) {
    return;
  }

  // Se è la prima apertura o arriva dalla vecchia demo v1, carichiamo la nuova demo Economia UNISA
  if (seedVer?.value !== CURRENT_SEED_VERSION) {
    await resetToDemoData();
  }
}

export async function clearWorkspaceData(): Promise<void> {
  await db.transaction(
    'rw',
    [
      db.notes,
      db.exams,
      db.whiteboards,
      db.calendarEvents,
      db.flashcards,
      db.quickNotes,
      db.settings,
    ],
    async () => {
      await Promise.all([
        db.notes.clear(),
        db.exams.clear(),
        db.whiteboards.clear(),
        db.calendarEvents.clear(),
        db.flashcards.clear(),
        db.quickNotes.clear(),
      ]);
      await db.settings.put({ key: 'demoState', value: 'empty' });
      await db.settings.put({ key: 'seedVersion', value: CURRENT_SEED_VERSION });
      await db.settings.put({ key: 'seeded', value: 'true' });
    }
  );
}

export async function resetToDemoData(): Promise<void> {
  await db.transaction(
    'rw',
    [
      db.notes,
      db.exams,
      db.whiteboards,
      db.calendarEvents,
      db.flashcards,
      db.quickNotes,
      db.settings,
    ],
    async () => {
      await Promise.all([
        db.notes.clear(),
        db.exams.clear(),
        db.whiteboards.clear(),
        db.calendarEvents.clear(),
        db.flashcards.clear(),
        db.quickNotes.clear(),
      ]);

      await db.notes.bulkAdd(createDemoNotes());
      await db.exams.bulkAdd(createDemoExams());
      await db.whiteboards.bulkAdd(createDemoWhiteboards());
      await db.calendarEvents.bulkAdd(createDemoCalendarEvents());
      await db.flashcards.bulkAdd(createDemoFlashcards());
      await db.quickNotes.bulkAdd(createDemoQuickNotes());

      const existingTheme = await db.settings.get('theme');
      if (!existingTheme) {
        await db.settings.put({ key: 'theme', value: 'classic' });
      }
      await db.settings.put({ key: 'studentName', value: 'Studente Economia · UNISA' });
      await db.settings.put({ key: 'degreeTargetCfu', value: '180' });
      await db.settings.put({ key: 'demoState', value: 'demo' });
      await db.settings.put({ key: 'seedVersion', value: CURRENT_SEED_VERSION });
      await db.settings.put({ key: 'seeded', value: 'true' });
    }
  );
}
