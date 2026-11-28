export interface BrandQuote {
  headline: string;
  subline: string;
  official?: boolean;
}

/**
 * Frasi ufficiali approvate da branding/utile/copy/ + estensioni nello stesso tono irriverente.
 */
export const OFFICIAL_BRAND_QUOTES: BrandQuote[] = [
  {
    headline: 'PROCRASTINATORE SERIALE? TI AIUTIAMO NOI!',
    subline: 'Almeno oggi apri gli appunti prima di aprire TikTok.',
    official: true,
  },
  {
    headline: 'APP-RENDI CON NOI!',
    subline: 'Un blocco alla volta, anche la sessione estiva fa meno paura.',
    official: true,
  },
  {
    headline: 'APP-UNTI PERFETTI',
    subline: 'Così chiari che stavolta li capisci pure tre giorni prima dell’orale.',
    official: true,
  },
  {
    headline: 'NON SALTARE PIÙ NESSUN APPELLO (O QUASI)',
    subline: 'Calendario, Kanban e countdown: zero scuse dell’ultimo minuto.',
    official: true,
  },
  {
    headline: 'TI MANCA IL TEMPO? TE LO CREIAMO NOI',
    subline: '25 minuti di Pomodoro valgono più di 4 ore a fissare il soffitto.',
    official: true,
  },
  {
    headline: 'E SE IL PROBLEMA FOSSI TU?',
    subline: 'Spoiler: no, è solo che ti serviva il diario universitario giusto.',
    official: true,
  },
];

export type SmemoThemeId = 'classic' | 'blu-smemo' | 'giallo-pop' | 'dark-punk';

export interface SmemoThemeOption {
  id: SmemoThemeId;
  label: string;
  description: string;
  swatchBg: string;
  swatchAccent: string;
}

export const SMEMO_THEMES: SmemoThemeOption[] = [
  {
    id: 'classic',
    label: 'Bianco & Blu',
    description: 'Pagina pulita, blu #006dff ufficiale',
    swatchBg: '#ffffff',
    swatchAccent: '#006dff',
  },
  {
    id: 'blu-smemo',
    label: 'Copertina Blu',
    description: 'Sidebar blu pieno con logo bianco',
    swatchBg: '#006dff',
    swatchAccent: '#fdbd21',
  },
  {
    id: 'giallo-pop',
    label: 'Giallo Pop',
    description: 'Energia post-it e diario scolastico',
    swatchBg: '#fdbd21',
    swatchAccent: '#006dff',
  },
  {
    id: 'dark-punk',
    label: 'Dark Sessione',
    description: 'Notturna per studiare fino alle 3:00',
    swatchBg: '#090d16',
    swatchAccent: '#ee4239',
  },
];
