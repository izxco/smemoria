import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpenCheck,
  ChevronDown,
  ExternalLink,
  GraduationCap,
  Menu,
  Search,
  UserCheck,
  Users,
} from 'lucide-react';
import { NAV_ITEMS, type SectionId } from '@/types/navigation';
import { cn } from '@/lib/utils';
import {
  SmemoriaBulbIcon,
  SmemoriaWordmark,
  TricolorBar,
} from '@/components/brand/BrandAssets';

interface TopHeaderProps {
  activeSection: SectionId;
  isDark: boolean;
  onOpenMobileMenu: () => void;
  onOpenSearch: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  activeSection,
  isDark,
  onOpenMobileMenu,
  onOpenSearch,
}) => {
  const [unisaOpen, setUnisaOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentNav = NAV_ITEMS.find((n) => n.id === activeSection) ?? NAV_ITEMS[0];

  useEffect(() => {
    if (!unisaOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setUnisaOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setUnisaOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [unisaOpen]);

  return (
    <header className="relative z-30 flex items-center justify-between gap-3 border-b border-[var(--smemo-border)] bg-[var(--smemo-surface-elevated)] px-4 py-2.5 sm:px-6">
      {/* Sinistra: Mobile menu + Brand | Desktop sezione attiva */}
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="rounded-xl p-2 hover:bg-black/5 lg:hidden"
          aria-label="Apri menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2 lg:hidden">
          <SmemoriaBulbIcon className="h-7 w-7 shrink-0" color={isDark ? '#ffffff' : '#006dff'} />
          <SmemoriaWordmark variant={isDark ? 'white' : 'blue'} size="sm" />
        </div>

        <div className="hidden min-w-0 items-center gap-2.5 lg:flex">
          <span className="rounded-full bg-[#006dff]/10 px-3 py-1 text-xs font-extrabold text-[#006dff]">
            {currentNav.label}
          </span>
          <span className="truncate text-xs font-medium text-[var(--smemo-text-muted)]">
            {currentNav.tagline}
          </span>
        </div>
      </div>

      {/* Destra: Ricerca mobile + Logo UNISA con Dropdown Riferimenti Progetto */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenSearch}
          className="rounded-xl p-2 text-[#006dff] hover:bg-[#006dff]/10 lg:hidden"
          aria-label="Cerca nel diario"
        >
          <Search className="h-5 w-5" />
        </button>

        {/* Bottone Logo Università degli Studi di Salerno + Dropdown */}
        <div ref={dropdownRef} className="relative">
          <button
            type="button"
            onClick={() => setUnisaOpen((o) => !o)}
            aria-expanded={unisaOpen}
            aria-haspopup="dialog"
            className={cn(
              'flex items-center gap-2.5 rounded-2xl border px-2.5 py-1.5 text-left transition-all',
              unisaOpen
                ? 'border-[#006dff] bg-[#006dff]/8 shadow-xs ring-2 ring-[#006dff]/20'
                : 'border-[var(--smemo-border)] bg-[var(--smemo-bg)] hover:border-[#006dff]/50'
            )}
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#003366] p-1 shadow-2xs">
              <img
                src="./unisa-seal.png"
                alt="Stemma Università degli Studi di Salerno"
                className="h-full w-full object-contain"
              />
            </span>
            <span className="hidden flex-col leading-tight sm:flex">
              <span className="text-[11px] font-extrabold uppercase tracking-wide text-[#006dff]">
                UNISA · Progetto
              </span>
              <span className="text-[10px] font-semibold text-[var(--smemo-text-muted)]">
                Univ. degli Studi di Salerno
              </span>
            </span>
            <ChevronDown
              className={cn(
                'h-4 w-4 text-[var(--smemo-text-muted)] transition-transform duration-200',
                unisaOpen && 'rotate-180 text-[#006dff]'
              )}
            />
          </button>

          {/* Dropdown Riferimenti Progetto Universitario */}
          {unisaOpen && (
            <div className="absolute right-0 mt-2 w-[320px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-[var(--smemo-border)] bg-[var(--smemo-surface-elevated)] shadow-2xl sm:w-[360px]">
              {/* Banner istituzionale UNISA */}
              <div className="bg-[#003366] px-5 py-4 text-white">
                <img
                  src="./unisa-logo-white.png"
                  alt="Università degli Studi di Salerno"
                  className="mx-auto h-16 w-auto object-contain"
                />
                <p className="mt-2 text-center text-[11px] font-semibold text-blue-100">
                  Progetto Universitario Open Source · Corso di Economia
                </p>
              </div>
              <TricolorBar className="h-1" />

              {/* Dettagli Docente, Obiettivo Progetto e Team Studenti */}
              <div className="space-y-3 p-4 text-sm">
                <div className="rounded-xl border border-[#006dff]/25 bg-[#006dff]/6 p-3 text-xs leading-relaxed text-[var(--smemo-text)]">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#006dff]">
                    Obiettivo · Case Study per Smemoranda
                  </div>
                  <p className="mt-1">
                    Progetto universitario per la creazione di un prodotto digitale pensato per{' '}
                    <strong>Smemoranda</strong> (brand consumer fisico, non software house B2B:
                    app <strong>Local-First, gratuita e open source</strong>).{' '}
                    <span className="text-[var(--smemo-text-muted)]">
                      Concept accademico indipendente, non affiliato all’azienda.
                    </span>
                  </p>
                </div>

                <div className="flex items-start gap-3 rounded-xl border border-[var(--smemo-border)] bg-[var(--smemo-bg)] p-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#006dff]/12 text-[#006dff]">
                    <GraduationCap className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--smemo-text-muted)]">
                      Docente di Riferimento
                    </div>
                    <div className="font-extrabold text-[var(--smemo-text)]">
                      Prof. Luca Carrubbo
                    </div>
                    <div className="text-xs text-[var(--smemo-text-muted)]">
                      Economia e Gestione delle Imprese · UNISA
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-xl border border-[#fdbd21]/60 bg-[#fdbd21]/12 p-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#fdbd21] text-slate-950">
                    <UserCheck className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-900 dark:text-amber-200">
                        Main Contributor
                      </span>
                    </div>
                    <div className="font-extrabold text-[var(--smemo-text)]">Giuseppe Izzo</div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <a
                        href="https://github.com/izxco"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#006dff] hover:underline"
                      >
                        github.com/izxco
                        <ExternalLink className="h-3 w-3" />
                      </a>
                      <a
                        href="https://orcid.org/0009-0002-2622-5964"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline dark:text-emerald-300"
                      >
                        ORCID 0009-0002-2622-5964
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-xl border border-[var(--smemo-border)] bg-[var(--smemo-bg)] p-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#ee4239]/12 text-[#ee4239]">
                    <Users className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--smemo-text-muted)]">
                      Team Studenti
                    </div>
                    <div className="text-xs font-semibold leading-snug text-[var(--smemo-text)]">
                      Realizzato con la collaborazione di altri studenti del corso di Economia
                      (UNISA).
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-[var(--smemo-border)] pt-3 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--smemo-text-muted)]">
                    <BookOpenCheck className="h-3.5 w-3.5 text-[#006dff]" />
                    Concept MIT · Livello 0
                  </span>
                  <a
                    href="https://github.com/izxco/smemoria"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-[#006dff] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#0054cc]"
                  >
                    Codice GitHub
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
