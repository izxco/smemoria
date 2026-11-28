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
      content: 'Benvenuto nel tuo diario universitario digitale!',
    },
    {
      type: 'paragraph',
      content:
        'Qui puoi scrivere appunti a blocchi stile Notion: digita "/" su una riga vuota per aggiungere titoli, checklist, tabelle o blocchi di codice. Tutto si salva in tempo reale sul tuo dispositivo (100% offline e Privacy-First).',
    },
    {
      type: 'heading',
      props: { level: 3 },
      content: 'Checklist sopravvivenza sessione',
    },
    {
      type: 'checkListItem',
      props: { checked: true },
      content: 'Smettere di dire "inizio lunedì" e aprire Smemoria',
    },
    {
      type: 'checkListItem',
      props: { checked: true },
      content: 'Caricare gli esami nel Libretto per vedere la media ponderata',
    },
    {
      type: 'checkListItem',
      props: { checked: false },
      content: 'Fare almeno 3 sessioni Pomodoro prima della pausa caffè',
    },
    {
      type: 'checkListItem',
      props: { checked: false },
      content: 'Ripassare 10 flashcard FSRS prima di dormire',
    },
  ];

  const uxBlocks = [
    {
      type: 'heading',
      props: { level: 2 },
      content: 'Lezione 08 — Euristica di Nielsen & Architettura dell’Informazione',
    },
    {
      type: 'paragraph',
      content:
        'Un’interfaccia studentesca funziona quando riduce il carico cognitivo: pochi click per arrivare agli appunti e feedback immediato sullo stato della sessione.',
    },
    {
      type: 'bulletListItem',
      content: 'Visibilità dello stato del sistema (es. barra CFU e countdown appelli)',
    },
    {
      type: 'bulletListItem',
      content: 'Coerenza tra linguaggio reale dello studente e micro-copy irriverente',
    },
    {
      type: 'bulletListItem',
      content: 'Prevenzione degli errori: salvataggio locale automatico + backup JSON',
    },
    {
      type: 'heading',
      props: { level: 3 },
      content: 'Domande probabili all’orale',
    },
    {
      type: 'numberedListItem',
      content: 'Differenza tra wireframe low-fidelity e prototipo interattivo.',
    },
    {
      type: 'numberedListItem',
      content: 'Perché il design Local-First abbatte i costi OPEX e tutela la privacy.',
    },
  ];

  const algoBlocks = [
    {
      type: 'heading',
      props: { level: 2 },
      content: 'Algoritmi & Strutture Dati — Complessità da ricordare',
    },
    {
      type: 'paragraph',
      content:
        'Schema rapido per il parziale di venerdì. Ricordarsi il caso peggiore del Quicksort quando il pivot è sempre minimo/massimo.',
    },
    {
      type: 'bulletListItem',
      content: 'Merge Sort: O(n log n) sempre, stabile, spazio ausiliario O(n).',
    },
    {
      type: 'bulletListItem',
      content: 'Quick Sort: O(n log n) medio, O(n²) peggiore, in-place.',
    },
    {
      type: 'bulletListItem',
      content: 'Tabella Hash: O(1) medio per inserimento/ricerca, O(n) in caso di collisioni estreme.',
    },
  ];

  return [
    {
      id: 'note-welcome',
      title: 'Guida rapida a Smemoria',
      emoji: '💡',
      course: 'Generale',
      blocksJson: JSON.stringify(welcomeBlocks),
      plainText:
        'Benvenuto nel tuo diario universitario digitale! Appunti a blocchi stile Notion checklist sessione libretto media ponderata Pomodoro flashcard FSRS.',
      pinned: true,
      createdAt: now - 86400000 * 3,
      updatedAt: now - 1000 * 60 * 15,
    },
    {
      id: 'note-ux',
      title: 'UX Design — Euristiche di Nielsen',
      emoji: '🎨',
      course: 'Interaction Design',
      blocksJson: JSON.stringify(uxBlocks),
      plainText:
        'Lezione 08 Euristica di Nielsen Architettura Informazione wireframe prototipo interattivo Local-First OPEX privacy.',
      pinned: true,
      createdAt: now - 86400000 * 2,
      updatedAt: now - 1000 * 60 * 45,
    },
    {
      id: 'note-algo',
      title: 'Algoritmi — Scheda Complessità',
      emoji: '⚡',
      course: 'Algoritmi e Strutture Dati',
      blocksJson: JSON.stringify(algoBlocks),
      plainText:
        'Algoritmi Strutture Dati Merge Sort Quick Sort Tabella Hash complessità parziale venerdì.',
      pinned: false,
      createdAt: now - 86400000,
      updatedAt: now - 1000 * 60 * 120,
    },
  ];
}

export function createDemoExams(): ExamItem[] {
  const now = Date.now();
  return [
    {
      id: 'exam-1',
      name: 'Interaction Design',
      professor: 'Prof.ssa Bianchi',
      cfu: 9,
      semester: '2° Anno · 1° Sem',
      status: 'booked',
      grade: null,
      cumLaude: false,
      examDate: addDaysIso(6),
      priority: 'high',
      notes: 'Consegnare prototipo Smemoria + slide pitch.',
      order: 0,
      updatedAt: now,
    },
    {
      id: 'exam-2',
      name: 'Algoritmi e Strutture Dati',
      professor: 'Prof. Rossi',
      cfu: 12,
      semester: '2° Anno · 1° Sem',
      status: 'studying',
      grade: null,
      cumLaude: false,
      examDate: addDaysIso(14),
      priority: 'high',
      notes: 'Ripassare grafi, Dijkstra e alberi bilanciati.',
      order: 0,
      updatedAt: now,
    },
    {
      id: 'exam-3',
      name: 'Basi di Dati',
      professor: 'Prof. Verdi',
      cfu: 9,
      semester: '2° Anno · 2° Sem',
      status: 'studying',
      grade: null,
      cumLaude: false,
      examDate: addDaysIso(23),
      priority: 'medium',
      notes: 'Normalizzazione 3NF/BCNF e query SQL avanzate.',
      order: 1,
      updatedAt: now,
    },
    {
      id: 'exam-4',
      name: 'Economia & Brand Strategy',
      professor: 'Prof.ssa Conti',
      cfu: 6,
      semester: '2° Anno · 2° Sem',
      status: 'todo',
      grade: null,
      cumLaude: false,
      examDate: addDaysIso(35),
      priority: 'low',
      notes: 'Preparare case study phygital e LTV.',
      order: 0,
      updatedAt: now,
    },
    {
      id: 'exam-5',
      name: 'Programmazione Web',
      professor: 'Prof. Ferri',
      cfu: 9,
      semester: '1° Anno · 2° Sem',
      status: 'passed',
      grade: 30,
      cumLaude: true,
      examDate: addDaysIso(-95),
      priority: 'low',
      notes: 'Progetto React + TypeScript valutato 30L!',
      order: 0,
      updatedAt: now,
    },
    {
      id: 'exam-6',
      name: 'Analisi Matematica 1',
      professor: 'Prof. Moretti',
      cfu: 12,
      semester: '1° Anno · 1° Sem',
      status: 'passed',
      grade: 26,
      cumLaude: false,
      examDate: addDaysIso(-180),
      priority: 'low',
      notes: 'Scritto + orale superati al primo appello.',
      order: 1,
      updatedAt: now,
    },
    {
      id: 'exam-7',
      name: 'Architettura degli Elaboratori',
      professor: 'Prof. Gallo',
      cfu: 9,
      semester: '1° Anno · 1° Sem',
      status: 'passed',
      grade: 28,
      cumLaude: false,
      examDate: addDaysIso(-160),
      priority: 'low',
      notes: 'Assembly MIPS e pipeline CPU.',
      order: 2,
      updatedAt: now,
    },
    {
      id: 'exam-8',
      name: 'Fondamenti di Comunicazione Visiva',
      professor: 'Prof.ssa Neri',
      cfu: 6,
      semester: '1° Anno · 2° Sem',
      status: 'passed',
      grade: 29,
      cumLaude: false,
      examDate: addDaysIso(-110),
      priority: 'low',
      notes: 'Tipografia, griglie e palette editoriali.',
      order: 3,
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
        x: 90,
        y: 80,
        width: 300,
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
        x: 125,
        y: 112,
        width: 230,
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
        text: 'SMEMORIA LIVELLO 0',
        fontSize: 18,
        fontFamily: 1,
        textAlign: 'center',
        verticalAlign: 'middle',
        baseline: 18,
        containerId: null,
        originalText: 'SMEMORIA LIVELLO 0',
        autoResize: true,
        lineHeight: 1.25,
      },
      {
        id: 'box-2',
        type: 'rectangle',
        x: 70,
        y: 230,
        width: 165,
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
        x: 92,
        y: 255,
        width: 120,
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
        text: '100% Offline',
        fontSize: 16,
        fontFamily: 1,
        textAlign: 'center',
        verticalAlign: 'middle',
        baseline: 16,
        containerId: null,
        originalText: '100% Offline',
        autoResize: true,
        lineHeight: 1.25,
      },
      {
        id: 'box-3',
        type: 'rectangle',
        x: 270,
        y: 230,
        width: 175,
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
        x: 292,
        y: 255,
        width: 130,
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
        text: 'Zero Server (0€)',
        fontSize: 16,
        fontFamily: 1,
        textAlign: 'center',
        verticalAlign: 'middle',
        baseline: 16,
        containerId: null,
        originalText: 'Zero Server (0€)',
        autoResize: true,
        lineHeight: 1.25,
      },
    ],
    appState: { viewBackgroundColor: '#ffffff' },
  };

  return [
    {
      id: 'wb-concept',
      title: 'Mappa Concettuale — Architettura Smemoria',
      course: 'Interaction Design',
      sceneJson: JSON.stringify(demoScene),
      updatedAt: now - 3600000,
    },
    {
      id: 'wb-grafi',
      title: 'Lavagna libera — Scarabocchi & Schemi',
      course: 'Algoritmi e Strutture Dati',
      sceneJson: JSON.stringify({ elements: [], appState: { viewBackgroundColor: '#ffffff' } }),
      updatedAt: now - 7200000,
    },
  ];
}

export function createDemoCalendarEvents(): CalendarEventItem[] {
  return [
    {
      id: 'evt-1',
      title: 'Lezione: Interaction Design',
      start: `${addDaysIso(0)} 10:00`,
      end: `${addDaysIso(0)} 12:00`,
      category: 'lezione',
      location: 'Aula B2 · Edificio U6',
      description: 'Revisione prototipi e test di usabilità.',
    },
    {
      id: 'evt-2',
      title: 'Sessione Pomodoro: Grafi & Alberi',
      start: `${addDaysIso(0)} 15:00`,
      end: `${addDaysIso(0)} 17:00`,
      category: 'studio',
      location: 'Biblioteca Centrale',
      description: '3 cicli da 25 minuti con ripasso flashcard.',
    },
    {
      id: 'evt-3',
      title: 'Lezione: Basi di Dati',
      start: `${addDaysIso(1)} 09:00`,
      end: `${addDaysIso(1)} 11:00`,
      category: 'lezione',
      location: 'Aula Magna',
      description: 'Indici B+Tree e ottimizzazione query.',
    },
    {
      id: 'evt-4',
      title: 'Scadenza consegna Slide Tesi',
      start: `${addDaysIso(3)} 18:00`,
      end: `${addDaysIso(3)} 19:00`,
      category: 'scadenza',
      location: 'Portale Moodle',
      description: 'Caricare PDF definitivo con QR code demo.',
    },
    {
      id: 'evt-5',
      title: 'APPELLO: Interaction Design',
      start: `${addDaysIso(6)} 09:30`,
      end: `${addDaysIso(6)} 12:30`,
      category: 'appello',
      location: 'Lab Design 3',
      description: 'Presentazione progetto Smemoria + discussione orale.',
    },
  ];
}

export function createDemoFlashcards(): FlashcardItem[] {
  const now = Date.now();
  const baseCard = () => JSON.stringify(createEmptyCard(new Date(now - 60000)));
  return [
    {
      id: 'fc-1',
      deck: 'Algoritmi',
      front: 'Qual è la complessità temporale del Merge Sort nel caso peggiore?',
      back: 'O(n log n). È un algoritmo stabile basato su Divide et Impera con spazio ausiliario O(n).',
      cardJson: baseCard(),
      dueAt: now - 60000,
      createdAt: now - 86400000,
    },
    {
      id: 'fc-2',
      deck: 'Algoritmi',
      front: 'Quando il Quick Sort degrada a O(n²)?',
      back: 'Quando il pivot scelto partiziona sempre in modo sbilanciato (es. array già ordinato scegliendo il primo elemento).',
      cardJson: baseCard(),
      dueAt: now - 50000,
      createdAt: now - 86400000,
    },
    {
      id: 'fc-3',
      deck: 'Interaction Design',
      front: 'Cosa significa architettura "Local-First"?',
      back: 'I dati vivono prima sul dispositivo dell’utente (es. IndexedDB): app istantanea, funzionante offline e privacy-first.',
      cardJson: baseCard(),
      dueAt: now - 40000,
      createdAt: now - 86400000,
    },
    {
      id: 'fc-4',
      deck: 'Basi di Dati',
      front: 'Quali proprietà garantisce una transazione ACID?',
      back: 'Atomicity (Atomicità), Consistency (Consistenza), Isolation (Isolamento), Durability (Persistenza).',
      cardJson: baseCard(),
      dueAt: now - 30000,
      createdAt: now - 86400000,
    },
    {
      id: 'fc-5',
      deck: 'Brand Strategy',
      front: 'Cos’è una strategia Phygital?',
      back: 'L’integrazione tra prodotto fisico (es. diario cartaceo con QR code) ed esperienza digitale per aumentare valore e retention.',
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
      text: 'Prenotare appello Interaction Design su Esse3 entro giovedì!',
      color: 'yellow',
      done: false,
      createdAt: now - 300000,
    },
    {
      id: 'qn-2',
      text: 'Chiedere appunti di Basi di Dati a Marco (lezione saltata 🤫)',
      color: 'yellow',
      done: false,
      createdAt: now - 200000,
    },
    {
      id: 'qn-3',
      text: 'Esportare backup .smemoria.json prima di cambiare browser',
      color: 'blue',
      done: true,
      createdAt: now - 100000,
    },
  ];
}

export async function ensureSeeded(): Promise<void> {
  const seeded = await db.settings.get('seeded');
  if (seeded?.value === 'true') return;
  await resetToDemoData();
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
      await db.settings.put({ key: 'studentName', value: 'Studente Demo' });
      await db.settings.put({ key: 'degreeTargetCfu', value: '180' });
      await db.settings.put({ key: 'seeded', value: 'true' });
    }
  );
}
