import React, { useEffect, useState } from 'react';
import { Command } from 'cmdk';
import { create, insertMultiple, search } from '@orama/orama';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  BookOpen,
  Calendar,
  Download,
  FileText,
  GraduationCap,
  Kanban,
  Layers,
  PenTool,
  Plus,
  Search,
  Sparkles,
  Sun,
} from 'lucide-react';
import { db } from '@/db/database';
import type { SectionId } from '@/types/navigation';
import { SmemoriaBulbIcon } from '@/components/brand/BrandAssets';

interface SearchDoc {
  id: string;
  kind: 'note' | 'exam' | 'whiteboard' | 'event' | 'flashcard';
  title: string;
  subtitle: string;
  body: string;
  section: SectionId;
  targetId: string;
}

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onNavigate: (section: SectionId, targetId?: string) => void;
  onCreateNote: () => void;
  onCreateWhiteboard: () => void;
  onOpenSettings: () => void;
  onExportBackup: () => void;
}

const GROUP_CLS =
  'mt-1 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-bold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-[var(--smemo-text-muted)]';

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onOpenChange,
  onNavigate,
  onCreateNote,
  onCreateWhiteboard,
  onOpenSettings,
  onExportBackup,
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchDoc[]>([]);

  const notes = useLiveQuery(() => db.notes.toArray(), []) ?? [];
  const exams = useLiveQuery(() => db.exams.toArray(), []) ?? [];
  const whiteboards = useLiveQuery(() => db.whiteboards.toArray(), []) ?? [];
  const events = useLiveQuery(() => db.calendarEvents.toArray(), []) ?? [];
  const flashcards = useLiveQuery(() => db.flashcards.toArray(), []) ?? [];

  // Shortcut Ctrl+K / Cmd+K
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenChange(!open);
      } else if (e.key === 'Escape' && open) {
        onOpenChange(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onOpenChange]);

  // Indicizzazione e ricerca client-side via Orama
  useEffect(() => {
    if (!open) return;

    let cancelled = false;

    async function runOramaSearch() {
      const docs: SearchDoc[] = [
        ...notes.map((n) => ({
          id: `note:${n.id}`,
          kind: 'note' as const,
          title: `${n.emoji} ${n.title}`,
          subtitle: `Appunti · ${n.course}`,
          body: `${n.title} ${n.course} ${n.plainText}`,
          section: 'appunti' as const,
          targetId: n.id,
        })),
        ...exams.map((e) => ({
          id: `exam:${e.id}`,
          kind: 'exam' as const,
          title: e.name,
          subtitle: `Esame · ${e.cfu} CFU · ${e.professor}`,
          body: `${e.name} ${e.professor} ${e.notes} ${e.semester}`,
          section: 'libretto' as const,
          targetId: e.id,
        })),
        ...whiteboards.map((w) => ({
          id: `wb:${w.id}`,
          kind: 'whiteboard' as const,
          title: w.title,
          subtitle: `Lavagna · ${w.course}`,
          body: `${w.title} ${w.course}`,
          section: 'lavagna' as const,
          targetId: w.id,
        })),
        ...events.map((ev) => ({
          id: `ev:${ev.id}`,
          kind: 'event' as const,
          title: ev.title,
          subtitle: `Calendario · ${ev.start}`,
          body: `${ev.title} ${ev.location} ${ev.description}`,
          section: 'calendario' as const,
          targetId: ev.id,
        })),
        ...flashcards.map((fc) => ({
          id: `fc:${fc.id}`,
          kind: 'flashcard' as const,
          title: fc.front,
          subtitle: `Flashcard · ${fc.deck}`,
          body: `${fc.deck} ${fc.front} ${fc.back}`,
          section: 'flashcard' as const,
          targetId: fc.id,
        })),
      ];

      if (!query.trim()) {
        if (!cancelled) setResults(docs.slice(0, 8));
        return;
      }

      const oramaDb = create({
        schema: {
          id: 'string',
          kind: 'string',
          title: 'string',
          subtitle: 'string',
          body: 'string',
          section: 'string',
          targetId: 'string',
        },
      });

      await insertMultiple(oramaDb, docs);
      const found = await search(oramaDb, {
        term: query.trim(),
        limit: 12,
        tolerance: 1,
      });

      if (!cancelled) {
        setResults(found.hits.map((h) => h.document as unknown as SearchDoc));
      }
    }

    runOramaSearch();
    return () => {
      cancelled = true;
    };
  }, [open, query, notes, exams, whiteboards, events, flashcards]);

  if (!open) return null;

  const iconForKind = (kind: SearchDoc['kind']) => {
    switch (kind) {
      case 'note':
        return <FileText className="h-4 w-4 text-[#006dff]" />;
      case 'exam':
        return <GraduationCap className="h-4 w-4 text-[#ee4239]" />;
      case 'whiteboard':
        return <PenTool className="h-4 w-4 text-[#fdbd21]" />;
      case 'event':
        return <Calendar className="h-4 w-4 text-[#006dff]" />;
      case 'flashcard':
        return <Layers className="h-4 w-4 text-[#ee4239]" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/50 p-4 pt-[12vh] backdrop-blur-xs"
      onClick={() => onOpenChange(false)}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--smemo-border)] bg-[var(--smemo-surface-elevated)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1 flex w-full">
          <div className="flex-1 bg-[#fdbd21]" />
          <div className="flex-1 bg-[#006dff]" />
          <div className="flex-1 bg-[#ee4239]" />
        </div>

        <Command shouldFilter={false} className="w-full">
          <div className="flex items-center gap-3 border-b border-[var(--smemo-border)] px-4 py-3">
            <Search className="h-4 w-4 shrink-0 text-[#006dff]" />
            <Command.Input
              autoFocus
              value={query}
              onValueChange={setQuery}
              placeholder="Cerca appunti, esami, lavagne, flashcard... (powered by Orama)"
              className="w-full bg-transparent text-sm text-[var(--smemo-text)] outline-none placeholder:text-[var(--smemo-text-muted)]"
            />
            <kbd className="rounded-md border border-[var(--smemo-border)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--smemo-text-muted)]">
              ESC
            </kbd>
          </div>

          <Command.List className="max-h-[380px] overflow-y-auto p-2">
            {query.trim() && (
              <Command.Group
                heading={`Risultati Orama (${results.length})`}
                className={GROUP_CLS}
              >
                {results.length === 0 ? (
                  <div className="flex items-center gap-3 rounded-xl px-3 py-4 text-sm text-[var(--smemo-text-muted)]">
                    <SmemoriaBulbIcon className="h-6 w-6 shrink-0" />
                    <span>Nessun risultato trovato per “{query}”.</span>
                  </div>
                ) : (
                  results.map((doc) => (
                    <Command.Item
                      key={doc.id}
                      onSelect={() => {
                        onNavigate(doc.section, doc.targetId);
                        onOpenChange(false);
                      }}
                      className="flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm text-[var(--smemo-text)] hover:bg-[#006dff]/10 aria-selected:bg-[#006dff]/10"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        {iconForKind(doc.kind)}
                        <div className="min-w-0">
                          <div className="truncate font-medium">{doc.title}</div>
                          <div className="truncate text-xs text-[var(--smemo-text-muted)]">
                            {doc.subtitle}
                          </div>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full bg-[var(--smemo-accent-soft)] px-2 py-0.5 text-[10px] font-semibold uppercase text-[#006dff]">
                        {doc.section}
                      </span>
                    </Command.Item>
                  ))
                )}
              </Command.Group>
            )}

            {!query.trim() && (
              <>
                <Command.Group
                  heading="Azioni rapide"
                  className={GROUP_CLS}
                >
                  <Command.Item
                    onSelect={() => {
                      onCreateNote();
                      onOpenChange(false);
                    }}
                    className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm text-[var(--smemo-text)] hover:bg-[#006dff]/10 aria-selected:bg-[#006dff]/10"
                  >
                    <Plus className="h-4 w-4 text-[#006dff]" />
                    <span>Nuova pagina App-unti</span>
                  </Command.Item>
                  <Command.Item
                    onSelect={() => {
                      onCreateWhiteboard();
                      onOpenChange(false);
                    }}
                    className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm text-[var(--smemo-text)] hover:bg-[#006dff]/10 aria-selected:bg-[#006dff]/10"
                  >
                    <PenTool className="h-4 w-4 text-[#fdbd21]" />
                    <span>Nuova lavagna Excalidraw</span>
                  </Command.Item>
                  <Command.Item
                    onSelect={() => {
                      onExportBackup();
                      onOpenChange(false);
                    }}
                    className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm text-[var(--smemo-text)] hover:bg-[#006dff]/10 aria-selected:bg-[#006dff]/10"
                  >
                    <Download className="h-4 w-4 text-[#006dff]" />
                    <span>Esporta backup locale (.smemoria.json)</span>
                  </Command.Item>
                  <Command.Item
                    onSelect={() => {
                      onOpenSettings();
                      onOpenChange(false);
                    }}
                    className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm text-[var(--smemo-text)] hover:bg-[#006dff]/10 aria-selected:bg-[#006dff]/10"
                  >
                    <Sparkles className="h-4 w-4 text-[#ee4239]" />
                    <span>Impostazioni, Copertine & Crediti Open Source</span>
                  </Command.Item>
                </Command.Group>

                <Command.Group
                  heading="Vai alla sezione"
                  className={GROUP_CLS}
                >
                  {(
                    [
                      ['oggi', 'Oggi · Diario', Sun],
                      ['appunti', 'App-unti (BlockNote)', BookOpen],
                      ['kanban', 'Sessione Kanban', Kanban],
                      ['libretto', 'Libretto Esami', GraduationCap],
                      ['calendario', 'Calendario Appelli', Calendar],
                      ['flashcard', 'Flashcard FSRS', Layers],
                    ] as const
                  ).map(([sec, label, Icon]) => (
                    <Command.Item
                      key={sec}
                      onSelect={() => {
                        onNavigate(sec);
                        onOpenChange(false);
                      }}
                      className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm text-[var(--smemo-text)] hover:bg-[#006dff]/10 aria-selected:bg-[#006dff]/10"
                    >
                      <Icon className="h-4 w-4 text-[#006dff]" />
                      <span>{label}</span>
                    </Command.Item>
                  ))}
                </Command.Group>

                <Command.Group
                  heading="Contenuti nel tuo diario"
                  className={GROUP_CLS}
                >
                  {results.map((doc) => (
                    <Command.Item
                      key={doc.id}
                      onSelect={() => {
                        onNavigate(doc.section, doc.targetId);
                        onOpenChange(false);
                      }}
                      className="flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm text-[var(--smemo-text)] hover:bg-[#006dff]/10 aria-selected:bg-[#006dff]/10"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        {iconForKind(doc.kind)}
                        <div className="min-w-0">
                          <div className="truncate font-medium">{doc.title}</div>
                          <div className="truncate text-xs text-[var(--smemo-text-muted)]">
                            {doc.subtitle}
                          </div>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full bg-[var(--smemo-accent-soft)] px-2 py-0.5 text-[10px] font-semibold uppercase text-[#006dff]">
                        {doc.section}
                      </span>
                    </Command.Item>
                  ))}
                </Command.Group>
              </>
            )}
          </Command.List>
        </Command>
      </div>
    </div>
  );
};
