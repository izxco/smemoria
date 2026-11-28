export type SectionId =
  | 'oggi'
  | 'appunti'
  | 'lavagna'
  | 'kanban'
  | 'libretto'
  | 'calendario'
  | 'flashcard';

export interface NavItemConfig {
  id: SectionId;
  label: string;
  shortLabel: string;
  tagline: string;
}

export const NAV_ITEMS: NavItemConfig[] = [
  {
    id: 'oggi',
    label: 'Oggi · Diario',
    shortLabel: 'Oggi',
    tagline: 'Citazione del giorno, post-it e Pomodoro',
  },
  {
    id: 'appunti',
    label: 'App-unti',
    shortLabel: 'Appunti',
    tagline: 'Editor a blocchi stile Notion (BlockNote)',
  },
  {
    id: 'lavagna',
    label: 'Lavagna & Schizzi',
    shortLabel: 'Lavagna',
    tagline: 'Mappe a mano libera (Excalidraw)',
  },
  {
    id: 'kanban',
    label: 'Sessione Kanban',
    shortLabel: 'Kanban',
    tagline: 'Esami drag & drop (dnd-kit)',
  },
  {
    id: 'libretto',
    label: 'Libretto Esami',
    shortLabel: 'Libretto',
    tagline: 'Media ponderata, CFU e grafici',
  },
  {
    id: 'calendario',
    label: 'Calendario Appelli',
    shortLabel: 'Agenda',
    tagline: 'Orario lezioni e date d’esame',
  },
  {
    id: 'flashcard',
    label: 'Flashcard FSRS',
    shortLabel: 'Ripasso',
    tagline: 'Ripetizione spaziata scientifica',
  },
];
