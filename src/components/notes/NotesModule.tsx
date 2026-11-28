import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useCreateBlockNote } from '@blocknote/react';
import { BlockNoteView } from '@blocknote/mantine';
import '@blocknote/core/fonts/inter.css';
import '@blocknote/mantine/style.css';
import {
  Download,
  FilePlus2,
  Pin,
  Search,
  Trash2,
} from 'lucide-react';
import { db } from '@/db/database';
import type { NotePage } from '@/db/types';
import { cn, uid } from '@/lib/utils';

const EMOJI_CHOICES = ['💡', '📘', '🎨', '⚡', '🧠', '📝', '🔥', '📐', '🧪', '🎯'];

function extractPlainText(blocks: unknown[]): string {
  const parts: string[] = [];
  const walk = (node: unknown) => {
    if (!node) return;
    if (typeof node === 'string') {
      parts.push(node);
      return;
    }
    if (Array.isArray(node)) {
      for (const item of node) walk(item);
      return;
    }
    if (typeof node === 'object') {
      const obj = node as Record<string, unknown>;
      if (typeof obj.text === 'string') parts.push(obj.text);
      if (obj.content) walk(obj.content);
      if (obj.children) walk(obj.children);
    }
  };
  walk(blocks);
  return parts.join(' ').replace(/\s+/g, ' ').trim();
}

interface BlockNotePaneProps {
  note: NotePage;
  isDark: boolean;
  onSaveContent: (id: string, blocksJson: string, plainText: string) => void;
}

const BlockNotePane: React.FC<BlockNotePaneProps> = ({ note, isDark, onSaveContent }) => {
  const initialContent = useMemo(() => {
    try {
      const parsed = JSON.parse(note.blocksJson);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch {
      // fallback a editor vuoto
    }
    return undefined;
  }, [note.id]);

  const editor = useCreateBlockNote({ initialContent });
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleChange = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      const doc = editor.document;
      const json = JSON.stringify(doc);
      const plain = extractPlainText(doc);
      onSaveContent(note.id, json, plain);
    }, 350);
  };

  const handleExportMarkdown = async () => {
    const md = await editor.blocksToMarkdownLossy(editor.document);
    const blob = new Blob([`# ${note.title}\n\n${md}`], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${note.title.toLowerCase().replace(/[^a-z0-9]+/gi, '-') || 'appunti'}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex items-center justify-end gap-2 border-b border-[var(--smemo-border)] px-4 py-2">
        <span className="text-[11px] font-semibold text-[var(--smemo-text-muted)]">
          Digita <kbd className="rounded bg-[var(--smemo-surface)] px-1.5 py-0.5 font-bold">/</kbd>{' '}
          per comandi blocco · Salvataggio automatico locale
        </span>
        <button
          type="button"
          onClick={handleExportMarkdown}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--smemo-border)] px-2.5 py-1 text-xs font-bold hover:border-[#006dff] hover:text-[#006dff]"
        >
          <Download className="h-3.5 w-3.5" />
          .md
        </button>
      </div>
      <div className="flex-1 overflow-y-auto py-3">
        <BlockNoteView
          editor={editor}
          theme={isDark ? 'dark' : 'light'}
          onChange={handleChange}
        />
      </div>
    </div>
  );
};

interface NotesModuleProps {
  selectedNoteId: string | null;
  onSelectNoteId: (id: string | null) => void;
  isDark: boolean;
}

export const NotesModule: React.FC<NotesModuleProps> = ({
  selectedNoteId,
  onSelectNoteId,
  isDark,
}) => {
  const notes = useLiveQuery(() => db.notes.orderBy('updatedAt').reverse().toArray(), []) ?? [];
  const [filter, setFilter] = useState('');

  const filteredNotes = useMemo(() => {
    const q = filter.trim().toLowerCase();
    const sorted = [...notes].sort((a, b) => Number(b.pinned) - Number(a.pinned));
    if (!q) return sorted;
    return sorted.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.course.toLowerCase().includes(q) ||
        n.plainText.toLowerCase().includes(q)
    );
  }, [notes, filter]);

  const activeNote =
    notes.find((n) => n.id === selectedNoteId) ?? filteredNotes[0] ?? null;

  useEffect(() => {
    if (!selectedNoteId && activeNote) {
      onSelectNoteId(activeNote.id);
    }
  }, [selectedNoteId, activeNote, onSelectNoteId]);

  const handleCreate = async () => {
    const now = Date.now();
    const newNote: NotePage = {
      id: uid('note'),
      title: 'Nuovi App-unti',
      emoji: EMOJI_CHOICES[Math.floor(Math.random() * EMOJI_CHOICES.length)],
      course: 'Corso',
      blocksJson: JSON.stringify([
        { type: 'paragraph', content: '' },
      ]),
      plainText: '',
      pinned: false,
      createdAt: now,
      updatedAt: now,
    };
    await db.notes.add(newNote);
    onSelectNoteId(newNote.id);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Eliminare questa pagina di appunti?')) return;
    await db.notes.delete(id);
    if (selectedNoteId === id) {
      const remaining = notes.filter((n) => n.id !== id);
      onSelectNoteId(remaining[0]?.id ?? null);
    }
  };

  const handleSaveContent = async (id: string, blocksJson: string, plainText: string) => {
    await db.notes.update(id, { blocksJson, plainText, updatedAt: Date.now() });
  };

  return (
    <div className="mx-auto flex h-[calc(100vh-115px)] max-w-7xl flex-col gap-4 lg:flex-row">
      {/* Colonna lista pagine */}
      <div className="flex w-full shrink-0 flex-col rounded-2xl border border-[var(--smemo-border)] bg-[var(--smemo-surface-elevated)] lg:w-72">
        <div className="border-b border-[var(--smemo-border)] p-3.5">
          <div className="flex items-center justify-between">
            <h1 className="font-display text-base uppercase text-[#006dff]">APP-UNTI PERFETTI</h1>
            <button
              type="button"
              onClick={handleCreate}
              className="inline-flex items-center gap-1 rounded-lg bg-[#006dff] px-2.5 py-1.5 text-xs font-bold text-white hover:bg-[#0054cc]"
            >
              <FilePlus2 className="h-3.5 w-3.5" />
              Nuova
            </button>
          </div>
          <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-[var(--smemo-border)] bg-[var(--smemo-bg)] px-2.5 py-1.5">
            <Search className="h-3.5 w-3.5 text-[var(--smemo-text-muted)]" />
            <input
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Filtra pagine..."
              className="w-full bg-transparent text-xs outline-none"
            />
          </div>
        </div>

        <div className="flex-1 space-y-1 overflow-y-auto p-2">
          {filteredNotes.map((n) => {
            const isSelected = activeNote?.id === n.id;
            return (
              <div
                key={n.id}
                onClick={() => onSelectNoteId(n.id)}
                className={cn(
                  'group flex cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2.5 transition',
                  isSelected
                    ? 'bg-[#006dff] text-white shadow-xs'
                    : 'hover:bg-[var(--smemo-surface)]'
                )}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="text-lg">{n.emoji}</span>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold">{n.title || 'Senza titolo'}</div>
                    <div
                      className={cn(
                        'truncate text-[11px]',
                        isSelected ? 'text-white/80' : 'text-[var(--smemo-text-muted)]'
                      )}
                    >
                      {n.course}
                    </div>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  {n.pinned && (
                    <Pin className={cn('h-3.5 w-3.5', isSelected ? 'text-[#fdbd21]' : 'text-[#006dff]')} />
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(n.id);
                    }}
                    className={cn(
                      'rounded p-1 opacity-0 transition group-hover:opacity-100',
                      isSelected ? 'hover:bg-white/20' : 'hover:bg-[#ee4239]/10 hover:text-[#ee4239]'
                    )}
                    title="Elimina pagina"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
          {filteredNotes.length === 0 && (
            <div className="p-6 text-center text-xs text-[var(--smemo-text-muted)]">
              Nessuna pagina. Clicca <strong>Nuova</strong> per iniziare!
            </div>
          )}
        </div>
      </div>

      {/* Area Editor BlockNote */}
      <div className="flex min-h-[500px] flex-1 flex-col overflow-hidden rounded-2xl border border-[var(--smemo-border)] bg-[var(--smemo-surface-elevated)]">
        {activeNote ? (
          <>
            <div className="border-b border-[var(--smemo-border)] px-6 py-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      const nextIdx =
                        (EMOJI_CHOICES.indexOf(activeNote.emoji) + 1) % EMOJI_CHOICES.length;
                      db.notes.update(activeNote.id, { emoji: EMOJI_CHOICES[nextIdx] });
                    }}
                    className="rounded-xl border border-[var(--smemo-border)] bg-[var(--smemo-surface)] px-2.5 py-1.5 text-2xl transition hover:scale-105"
                    title="Cambia icona pagina"
                  >
                    {activeNote.emoji}
                  </button>
                  <input
                    value={activeNote.course}
                    onChange={(e) =>
                      db.notes.update(activeNote.id, {
                        course: e.target.value,
                        updatedAt: Date.now(),
                      })
                    }
                    placeholder="Nome corso..."
                    className="rounded-full bg-[#006dff]/10 px-3 py-1 text-xs font-bold text-[#006dff] outline-none focus:ring-2 focus:ring-[#006dff]/30"
                  />
                </div>

                <button
                  type="button"
                  onClick={() =>
                    db.notes.update(activeNote.id, { pinned: !activeNote.pinned })
                  }
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition',
                    activeNote.pinned
                      ? 'border-[#fdbd21] bg-[#fdbd21]/20 text-amber-950 dark:text-amber-200'
                      : 'border-[var(--smemo-border)] text-[var(--smemo-text-muted)] hover:border-[#006dff]'
                  )}
                >
                  <Pin className="h-3.5 w-3.5" />
                  {activeNote.pinned ? 'Fissata' : 'Fissa in cima'}
                </button>
              </div>

              <input
                value={activeNote.title}
                onChange={(e) =>
                  db.notes.update(activeNote.id, {
                    title: e.target.value,
                    updatedAt: Date.now(),
                  })
                }
                placeholder="Titolo pagina..."
                className="mt-3 w-full bg-transparent text-2xl font-extrabold tracking-tight outline-none sm:text-3xl"
              />
            </div>

            <BlockNotePane
              key={activeNote.id}
              note={activeNote}
              isDark={isDark}
              onSaveContent={handleSaveContent}
            />
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
            <p className="font-display text-xl uppercase text-[#006dff]">APP-UNTI PERFETTI</p>
            <p className="text-sm text-[var(--smemo-text-muted)]">
              Crea la tua prima pagina di appunti stile Notion!
            </p>
            <button
              type="button"
              onClick={handleCreate}
              className="rounded-xl bg-[#006dff] px-4 py-2 text-sm font-bold text-white"
            >
              Crea Pagina
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
