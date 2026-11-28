import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  FSRS,
  Rating,
  createEmptyCard,
  type Card,
  type Grade,
} from 'ts-fsrs';
import {
  Brain,
  CheckCircle2,
  Eye,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { db } from '@/db/database';
import type { FlashcardItem } from '@/db/types';
import { cn, uid } from '@/lib/utils';

const scheduler = new FSRS();

function parseFsrsCard(cardJson: string): Card {
  try {
    const raw = JSON.parse(cardJson) as Record<string, unknown>;
    return {
      ...createEmptyCard(),
      ...raw,
      due: raw.due ? new Date(String(raw.due)) : new Date(),
      last_review: raw.last_review ? new Date(String(raw.last_review)) : undefined,
    } as Card;
  } catch {
    return createEmptyCard();
  }
}

function formatInterval(due: Date, now: Date): string {
  const diffMin = Math.max(1, Math.round((due.getTime() - now.getTime()) / 60000));
  if (diffMin < 60) return `${diffMin}m`;
  const diffHours = Math.round(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h`;
  const diffDays = Math.round(diffHours / 24);
  if (diffDays < 30) return `${diffDays}g`;
  const diffMonths = Math.round(diffDays / 30);
  return `${diffMonths} mesi`;
}

const RATING_BUTTONS: { grade: Grade; label: string; sub: string; cls: string }[] = [
  {
    grade: Rating.Again,
    label: 'Da rifare',
    sub: 'Vuoto totale',
    cls: 'border-[#ee4239] bg-[#ee4239]/10 text-[#ee4239] hover:bg-[#ee4239] hover:text-white',
  },
  {
    grade: Rating.Hard,
    label: 'Difficile',
    sub: 'A fatica',
    cls: 'border-[#fdbd21] bg-[#fdbd21]/15 text-amber-900 dark:text-amber-200 hover:bg-[#fdbd21] hover:text-slate-950',
  },
  {
    grade: Rating.Good,
    label: 'Bene',
    sub: 'Ricordata',
    cls: 'border-[#006dff] bg-[#006dff]/10 text-[#006dff] hover:bg-[#006dff] hover:text-white',
  },
  {
    grade: Rating.Easy,
    label: 'Facile',
    sub: 'Da 30 e Lode',
    cls: 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500 hover:text-white',
  },
];

export const FlashcardModule: React.FC = () => {
  const cards = useLiveQuery(() => db.flashcards.orderBy('dueAt').toArray(), []) ?? [];
  const [selectedDeck, setSelectedDeck] = useState<string>('ALL');
  const [revealed, setRevealed] = useState(false);
  const [tab, setTab] = useState<'study' | 'manage'>('study');
  const [reviewedInSession, setReviewedInSession] = useState(0);

  const [newDeck, setNewDeck] = useState('Algoritmi');
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');

  const decks = useMemo(() => {
    const set = new Set(cards.map((c) => c.deck));
    return Array.from(set).sort();
  }, [cards]);

  const filteredCards = useMemo(
    () => (selectedDeck === 'ALL' ? cards : cards.filter((c) => c.deck === selectedDeck)),
    [cards, selectedDeck]
  );

  const dueCards = useMemo(() => {
    const now = Date.now();
    return filteredCards.filter((c) => c.dueAt <= now);
  }, [filteredCards]);

  const currentCard: FlashcardItem | null = dueCards[0] ?? null;

  const previewMap = useMemo(() => {
    if (!currentCard) return null;
    const now = new Date();
    const parsed = parseFsrsCard(currentCard.cardJson);
    const preview = scheduler.repeat(parsed, now);
    return { now, preview };
  }, [currentCard]);

  const handleRate = async (grade: Grade) => {
    if (!currentCard || !previewMap) return;
    const result = previewMap.preview[grade];
    const updatedFsrs = result.card;
    await db.flashcards.update(currentCard.id, {
      cardJson: JSON.stringify(updatedFsrs),
      dueAt: updatedFsrs.due.getTime(),
    });
    setRevealed(false);
    setReviewedInSession((n) => n + 1);
  };

  const handleAddCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFront.trim() || !newBack.trim()) return;
    const now = Date.now();
    const empty = createEmptyCard(new Date(now - 1000));
    await db.flashcards.add({
      id: uid('fc'),
      deck: newDeck.trim() || 'Generale',
      front: newFront.trim(),
      back: newBack.trim(),
      cardJson: JSON.stringify(empty),
      dueAt: now - 1000,
      createdAt: now,
    });
    setNewFront('');
    setNewBack('');
  };

  const handleResetDeckDue = async () => {
    const now = Date.now() - 1000;
    await Promise.all(
      filteredCards.map((c) =>
        db.flashcards.update(c.id, {
          cardJson: JSON.stringify(createEmptyCard(new Date(now))),
          dueAt: now,
        })
      )
    );
    setRevealed(false);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl uppercase text-[#006dff]">
            APP-RENDI CON NOI! · FLASHCARD FSRS
          </h1>
          <p className="text-sm text-[var(--smemo-text-muted)]">
            Ripetizione spaziata scientifica con algoritmo <strong>ts-fsrs</strong> (lo stesso di Anki moderno).
          </p>
        </div>

        <div className="flex items-center gap-1.5 rounded-xl border border-[var(--smemo-border)] bg-[var(--smemo-surface)] p-1">
          <button
            type="button"
            onClick={() => setTab('study')}
            className={cn(
              'rounded-lg px-3.5 py-1.5 text-xs font-bold transition',
              tab === 'study' ? 'bg-[#006dff] text-white' : 'text-[var(--smemo-text-muted)]'
            )}
          >
            Ripassa ({dueCards.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('manage')}
            className={cn(
              'rounded-lg px-3.5 py-1.5 text-xs font-bold transition',
              tab === 'manage' ? 'bg-[#006dff] text-white' : 'text-[var(--smemo-text-muted)]'
            )}
          >
            Gestisci Carte ({cards.length})
          </button>
        </div>
      </div>

      {/* Filtro Mazzi */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setSelectedDeck('ALL');
            setRevealed(false);
          }}
          className={cn(
            'rounded-full px-3.5 py-1.5 text-xs font-bold transition',
            selectedDeck === 'ALL'
              ? 'bg-[#006dff] text-white'
              : 'border border-[var(--smemo-border)] bg-[var(--smemo-surface-elevated)] hover:border-[#006dff]'
          )}
        >
          Tutti i mazzi ({cards.length})
        </button>
        {decks.map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => {
              setSelectedDeck(d);
              setRevealed(false);
            }}
            className={cn(
              'rounded-full px-3.5 py-1.5 text-xs font-bold transition',
              selectedDeck === d
                ? 'bg-[#006dff] text-white'
                : 'border border-[var(--smemo-border)] bg-[var(--smemo-surface-elevated)] hover:border-[#006dff]'
            )}
          >
            {d}
          </button>
        ))}
      </div>

      {tab === 'study' ? (
        currentCard && previewMap ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-bold text-[var(--smemo-text-muted)]">
              <span>Mazzo: {currentCard.deck}</span>
              <span>
                Da ripassare ora: <strong className="text-[#006dff]">{dueCards.length}</strong> ·
                Ripassate in sessione: <strong>{reviewedInSession}</strong>
              </span>
            </div>

            {/* Carta interattiva */}
            <div className="smemo-notebook-paper flex min-h-[300px] flex-col justify-between rounded-3xl border-2 border-[#006dff]/25 bg-[var(--smemo-surface-elevated)] p-6 shadow-md sm:p-8">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#006dff]/10 px-3 py-1 text-xs font-bold text-[#006dff]">
                  <Brain className="h-3.5 w-3.5" />
                  {currentCard.deck}
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--smemo-text-muted)]">
                  {revealed ? 'Risposta' : 'Domanda'}
                </span>
              </div>

              <div className="my-6 space-y-5 text-center">
                <p className="text-xl font-extrabold leading-snug sm:text-2xl">
                  {currentCard.front}
                </p>

                {revealed && (
                  <div className="mx-auto max-w-2xl rounded-2xl border border-[#fdbd21] bg-[#fdbd21]/18 p-5 text-base font-medium leading-relaxed text-[var(--smemo-text)]">
                    {currentCard.back}
                  </div>
                )}
              </div>

              {!revealed ? (
                <button
                  type="button"
                  onClick={() => setRevealed(true)}
                  className="mx-auto inline-flex items-center gap-2 rounded-2xl bg-[#006dff] px-8 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#0054cc]"
                >
                  <Eye className="h-4 w-4" />
                  Mostra Risposta
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {RATING_BUTTONS.map((btn) => {
                    const nextDue = previewMap.preview[btn.grade].card.due;
                    return (
                      <button
                        key={btn.grade}
                        type="button"
                        onClick={() => handleRate(btn.grade)}
                        className={cn(
                          'flex flex-col items-center rounded-2xl border-2 px-3 py-3 transition',
                          btn.cls
                        )}
                      >
                        <span className="text-sm font-extrabold">{btn.label}</span>
                        <span className="text-[11px] opacity-80">
                          {formatInterval(nextDue, previewMap.now)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-[var(--smemo-border)] bg-[var(--smemo-surface-elevated)] p-10 text-center">
            <CheckCircle2 className="h-12 w-12 text-emerald-500" />
            <div>
              <h2 className="font-display text-xl uppercase text-[#006dff]">
                TUTTO RIPASSATO PER OGGI! 🎉
              </h2>
              <p className="mt-1 text-sm text-[var(--smemo-text-muted)]">
                L’algoritmo FSRS ti riproporrà le carte esattamente prima che inizi a dimenticarle.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                onClick={handleResetDeckDue}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--smemo-border)] px-4 py-2 text-xs font-bold hover:border-[#006dff]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Ripassa subito di nuovo
              </button>
              <button
                type="button"
                onClick={() => setTab('manage')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#006dff] px-4 py-2 text-xs font-bold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                Crea nuove Flashcard
              </button>
            </div>
          </div>
        )
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Form Nuova Flashcard */}
          <form
            onSubmit={handleAddCard}
            className="space-y-3 rounded-2xl border border-[var(--smemo-border)] bg-[var(--smemo-surface-elevated)] p-5"
          >
            <h2 className="flex items-center gap-2 text-base font-bold">
              <Sparkles className="h-4 w-4 text-[#006dff]" />
              Nuova Flashcard
            </h2>
            <input
              required
              placeholder="Mazzo / Materia (es. Basi di Dati)"
              value={newDeck}
              onChange={(e) => setNewDeck(e.target.value)}
              className="w-full rounded-xl border border-[var(--smemo-border)] bg-[var(--smemo-bg)] px-3.5 py-2 text-sm outline-none focus:border-[#006dff]"
            />
            <textarea
              required
              rows={3}
              placeholder="Fronte (Domanda d'esame)"
              value={newFront}
              onChange={(e) => setNewFront(e.target.value)}
              className="w-full rounded-xl border border-[var(--smemo-border)] bg-[var(--smemo-bg)] px-3.5 py-2 text-sm outline-none focus:border-[#006dff]"
            />
            <textarea
              required
              rows={3}
              placeholder="Retro (Risposta sintetica)"
              value={newBack}
              onChange={(e) => setNewBack(e.target.value)}
              className="w-full rounded-xl border border-[var(--smemo-border)] bg-[var(--smemo-bg)] px-3.5 py-2 text-sm outline-none focus:border-[#006dff]"
            />
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#006dff] py-2.5 text-sm font-bold text-white hover:bg-[#0054cc]"
            >
              <Plus className="h-4 w-4" />
              Aggiungi al Mazzo
            </button>
          </form>

          {/* Lista Carte */}
          <div className="space-y-2.5 lg:col-span-2">
            {filteredCards.map((c) => {
              const isDue = c.dueAt <= Date.now();
              return (
                <div
                  key={c.id}
                  className="flex items-start justify-between gap-3 rounded-2xl border border-[var(--smemo-border)] bg-[var(--smemo-surface-elevated)] p-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-[#006dff]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#006dff]">
                        {c.deck}
                      </span>
                      <span
                        className={cn(
                          'text-[11px] font-bold',
                          isDue ? 'text-[#ee4239]' : 'text-emerald-600'
                        )}
                      >
                        {isDue
                          ? 'Pronta ora'
                          : `Prossimo ripasso: ${new Date(c.dueAt).toLocaleDateString('it-IT')}`}
                      </span>
                    </div>
                    <p className="text-sm font-bold">{c.front}</p>
                    <p className="text-xs text-[var(--smemo-text-muted)]">{c.back}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => db.flashcards.delete(c.id)}
                    className="rounded-lg p-1.5 text-[var(--smemo-text-muted)] hover:bg-[#ee4239]/10 hover:text-[#ee4239]"
                    title="Elimina flashcard"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
