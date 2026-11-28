import React from 'react';
import {
  BookOpen,
  Calendar,
  GraduationCap,
  Kanban,
  Layers,
  PenTool,
  Search,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { NAV_ITEMS, type SectionId } from '@/types/navigation';
import { SMEMO_THEMES, type SmemoThemeId } from '@/data/brandCopy';
import {
  BrandBurstTrio,
  SmemoriaBulbIcon,
  SmemoriaWordmark,
} from '@/components/brand/BrandAssets';

interface SidebarProps {
  activeSection: SectionId;
  onSelectSection: (section: SectionId) => void;
  theme: SmemoThemeId;
  onChangeTheme: (theme: SmemoThemeId) => void;
  onOpenSearch: () => void;
  onOpenSettings: () => void;
  dueFlashcardsCount: number;
  activeExamsCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const sectionIconMap: Record<SectionId, React.ComponentType<{ className?: string }>> = {
  oggi: Sun,
  appunti: BookOpen,
  lavagna: PenTool,
  kanban: Kanban,
  libretto: GraduationCap,
  calendario: Calendar,
  flashcard: Layers,
};

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  theme,
  onChangeTheme,
  onOpenSearch,
  onOpenSettings,
  dueFlashcardsCount,
  activeExamsCount,
  mobileOpen,
  onCloseMobile,
}) => {
  const isDarkSidebar = theme === 'blu-smemo' || theme === 'dark-punk';
  const wordmarkVariant = isDarkSidebar ? 'white' : 'blue';
  const bulbColor = isDarkSidebar ? '#ffffff' : '#006dff';

  const content = (
    <aside className="flex h-full w-68 flex-col border-r border-[var(--smemo-border)] bg-[var(--smemo-sidebar-bg)] text-[var(--smemo-sidebar-text)] transition-colors duration-200">
      {/* Header Brand */}
      <div className="flex items-center justify-between px-5 pt-5 pb-4">
        <button
          type="button"
          onClick={() => {
            onSelectSection('oggi');
            onCloseMobile();
          }}
          className="flex items-center gap-2.5 text-left focus:outline-none"
        >
          <SmemoriaBulbIcon className="h-9 w-9 shrink-0" color={bulbColor} />
          <SmemoriaWordmark
            variant={wordmarkVariant}
            size="md"
            showTricolor={theme === 'dark-punk'}
          />
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-lg p-1.5 opacity-75 hover:opacity-100 lg:hidden"
          aria-label="Chiudi menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Bottone Ricerca Ctrl+K */}
      <div className="px-4 pb-3">
        <button
          type="button"
          onClick={() => {
            onOpenSearch();
            onCloseMobile();
          }}
          className={cn(
            'flex w-full items-center justify-between rounded-xl border px-3 py-2 text-sm transition-all',
            isDarkSidebar
              ? 'border-white/20 bg-white/10 text-white placeholder:text-white/70 hover:bg-white/15'
              : 'border-[var(--smemo-border)] bg-white/90 text-slate-600 shadow-2xs hover:border-[#006dff]/40'
          )}
        >
          <span className="flex items-center gap-2">
            <Search className="h-4 w-4 opacity-80" />
            <span>Cerca nel diario...</span>
          </span>
          <kbd
            className={cn(
              'rounded px-1.5 py-0.5 text-[10px] font-bold',
              isDarkSidebar ? 'bg-white/15 text-white' : 'bg-slate-100 text-slate-500'
            )}
          >
            Ctrl K
          </kbd>
        </button>
      </div>

      {/* Menu Navigazione */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-1">
        {NAV_ITEMS.map((item) => {
          const Icon = sectionIconMap[item.id];
          const isActive = activeSection === item.id;
          const badge =
            item.id === 'flashcard' && dueFlashcardsCount > 0
              ? { text: String(dueFlashcardsCount), color: 'bg-[#ee4239] text-white' }
              : item.id === 'kanban' && activeExamsCount > 0
                ? { text: String(activeExamsCount), color: 'bg-[#fdbd21] text-slate-950' }
                : null;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectSection(item.id);
                onCloseMobile();
              }}
              className={cn(
                'group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold transition-all',
                isActive
                  ? 'bg-[var(--smemo-sidebar-active-bg)] text-[var(--smemo-sidebar-active-text)] shadow-sm'
                  : isDarkSidebar
                    ? 'text-white/85 hover:bg-white/12 hover:text-white'
                    : 'text-[var(--smemo-sidebar-text)]/85 hover:bg-black/5'
              )}
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </span>
              {badge && (
                <span
                  className={cn(
                    'rounded-full px-2 py-0.5 text-[11px] font-bold leading-none',
                    badge.color
                  )}
                >
                  {badge.text}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Selettore Copertina Smemo */}
      <div className="border-t border-current/10 px-4 py-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider opacity-75">
            Copertina Smemo
          </span>
          <span
            className={cn(
              'inline-flex items-center rounded-full px-1.5 py-0.5',
              theme === 'blu-smemo' && 'bg-white/95 shadow-2xs'
            )}
          >
            <BrandBurstTrio iconClassName="w-3.5 h-3.5" />
          </span>
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {SMEMO_THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              title={`${t.label} — ${t.description}`}
              onClick={() => onChangeTheme(t.id)}
              className={cn(
                'relative flex h-9 items-center justify-center rounded-lg border-2 transition-transform hover:scale-105',
                theme === t.id
                  ? isDarkSidebar
                    ? 'border-white ring-2 ring-white/40'
                    : 'border-[#006dff] ring-2 ring-[#006dff]/30'
                  : 'border-black/15'
              )}
              style={{ backgroundColor: t.swatchBg }}
            >
              <span
                className="h-3.5 w-3.5 rounded-full border border-black/10"
                style={{ backgroundColor: t.swatchAccent }}
              />
            </button>
          ))}
        </div>
      </div>

      {/* Footer Settings + Disclaimer */}
      <div className="border-t border-current/10 px-4 py-3">
        <button
          type="button"
          onClick={() => {
            onOpenSettings();
            onCloseMobile();
          }}
          className={cn(
            'flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition-colors',
            isDarkSidebar ? 'bg-white/10 hover:bg-white/15' : 'bg-black/5 hover:bg-black/10'
          )}
        >
          <span className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            <span>Backup, Dati & Info</span>
          </span>
          <span className="rounded-md bg-[#fdbd21] px-1.5 py-0.5 text-[10px] font-extrabold text-slate-950">
            0€ LOCAL
          </span>
        </button>
        <p className="mt-2.5 text-[10px] leading-snug opacity-65">
          Concept accademico open source · Non affiliato al marchio Smemoranda.
        </p>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop */}
      <div className="hidden h-full lg:block">{content}</div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 flex bg-slate-950/50 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
        >
          <div className="h-full" onClick={(e) => e.stopPropagation()}>
            {content}
          </div>
        </div>
      )}
    </>
  );
};
