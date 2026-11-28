import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CalendarClock,
  Check,
  FileText,
  GraduationCap,
  Layers,
  Pin,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { db } from '@/db/database';
import { OFFICIAL_BRAND_QUOTES } from '@/data/brandCopy';
import { cn, daysUntil, formatItalianDate, uid } from '@/lib/utils';
import type { SectionId } from '@/types/navigation';
import {
  BrandBurst,
  BrandBurstTrio,
  SmemoriaBulbIcon,
  TricolorBar,
} from '@/components/brand/BrandAssets';
import { PomodoroWidget } from './PomodoroWidget';

interface DashboardOggiProps {
  studentName: string;
  degreeTargetCfu: number;
  onNavigate: (section: SectionId, targetId?: string) => void;
  onCreateNote: () => void;
}

export const DashboardOggi: React.FC<DashboardOggiProps> = ({
  studentName,
  degreeTargetCfu,
  onNavigate,
  onCreateNote,
}) => {
  const [quoteIdx, setQuoteIdx] = useState(() => {
    const dayOfYear = Math.floor(Date.now() / 86400000);
    return dayOfYear % OFFICIAL_BRAND_QUOTES.length;
  });
  const [newPostIt, setNewPostIt] = useState('');
  const [postItColor, setPostItColor] = useState<'yellow' | 'blue' | 'red'>('yellow');

  const notes = useLiveQuery(() => db.notes.orderBy('updatedAt').reverse().limit(4).toArray(), []) ?? [];
  const exams = useLiveQuery(() => db.exams.toArray(), []) ?? [];
  const quickNotes = useLiveQuery(() => db.quickNotes.orderBy('createdAt').reverse().toArray(), []) ?? [];
  const events = useLiveQuery(() => db.calendarEvents.orderBy('start').limit(4).toArray(), []) ?? [];
  const flashcards = useLiveQuery(() => db.flashcards.toArray(), []) ?? [];

  const stats = useMemo(() => {
    const passed = exams.filter((e) => e.status === 'passed' && e.grade !== null);
    const totalCfu = passed.reduce((acc, e) => acc + e.cfu, 0);
    const weightedSum = passed.reduce((acc, e) => acc + (e.grade ?? 0) * e.cfu, 0);
    const weightedAvg = totalCfu > 0 ? weightedSum / totalCfu : 0;
    const degreeBase = weightedAvg > 0 ? (weightedAvg * 110) / 30 : 0;

    const upcoming = exams
      .filter((e) => e.status !== 'passed' && e.examDate)
      .map((e) => ({ exam: e, days: daysUntil(e.examDate) }))
      .filter((x) => x.days !== null && x.days >= 0)
      .sort((a, b) => (a.days ?? 999) - (b.days ?? 999));

    const dueCards = flashcards.filter((f) => f.dueAt <= Date.now()).length;

    return {
      totalCfu,
      weightedAvg,
      degreeBase,
      nextExam: upcoming[0] ?? null,
      dueCards,
      activeExamsCount: exams.filter((e) => e.status !== 'passed').length,
    };
  }, [exams, flashcards]);

  const quote = OFFICIAL_BRAND_QUOTES[quoteIdx];

  const handleAddPostIt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostIt.trim()) return;
    await db.quickNotes.add({
      id: uid('qn'),
      text: newPostIt.trim(),
      color: postItColor,
      done: false,
      createdAt: Date.now(),
    });
    setNewPostIt('');
  };

  const togglePostIt = async (id: string, done: boolean) => {
    await db.quickNotes.update(id, { done: !done });
  };

  const deletePostIt = async (id: string) => {
    await db.quickNotes.delete(id);
  };

  const postItStyles: Record<string, string> = {
    yellow: 'bg-[#fef08a] text-slate-900 border-[#fdbd21]/70',
    blue: 'bg-[#dbeafe] text-slate-900 border-[#006dff]/40',
    red: 'bg-[#fee2e2] text-slate-900 border-[#ee4239]/40',
    white: 'bg-white text-slate-900 border-slate-200',
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-10">
      {/* HERO DIARIO DEL GIORNO — Stile Copy Ufficiali Smemoria */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl border border-[var(--smemo-border)] bg-[var(--smemo-surface-elevated)] shadow-sm"
      >
        <div className="flex flex-col gap-5 p-6 md:flex-row md:items-center md:justify-between md:p-8">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <SmemoriaBulbIcon className="h-9 w-9 shrink-0" />
              <span className="rounded-full bg-[#006dff]/10 px-3 py-1 text-xs font-bold capitalize text-[#006dff]">
                {formatItalianDate()}
              </span>
              <span className="text-xs font-semibold text-[var(--smemo-text-muted)]">
                Ciao, {studentName} 👋
              </span>
            </div>

            <h1 className="font-display text-2xl leading-[1.08] uppercase text-[#006dff] sm:text-3xl md:text-4xl">
              {quote.headline}
            </h1>
            <p className="max-w-2xl text-sm font-medium text-[var(--smemo-text-muted)] sm:text-base">
              {quote.subline}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={onCreateNote}
                className="inline-flex items-center gap-2 rounded-xl bg-[#006dff] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#0054cc]"
              >
                <Plus className="h-4 w-4" />
                Scrivi nuovi App-unti!
              </button>
              <button
                type="button"
                onClick={() => setQuoteIdx((i) => (i + 1) % OFFICIAL_BRAND_QUOTES.length)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--smemo-border)] bg-[var(--smemo-bg)] px-3.5 py-2.5 text-xs font-bold transition hover:border-[#006dff] hover:text-[#006dff]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Altra perla
              </button>
            </div>
          </div>

          <div className="hidden shrink-0 flex-col items-end gap-3 md:flex">
            <BrandBurstTrio iconClassName="w-8 h-8" />
            <span className="rounded-full border border-[#006dff]/25 bg-[#006dff]/5 px-3 py-1 text-[11px] font-bold text-[#006dff]">
              100% Local-First · Offline
            </span>
          </div>
        </div>
        <TricolorBar className="h-1.5" />
      </motion.section>

      {/* 4 KPI CARDS CLICCABILI */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Prossimo Appello */}
        <button
          type="button"
          onClick={() => onNavigate('kanban')}
          className="group rounded-2xl border border-[var(--smemo-border)] bg-[var(--smemo-surface-elevated)] p-4 text-left shadow-2xs transition hover:-translate-y-0.5 hover:border-[#ee4239]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--smemo-text-muted)]">
              Prossimo Appello
            </span>
            <BrandBurst variant="red" className="h-5 w-5" />
          </div>
          {stats.nextExam ? (
            <>
              <div className="mt-2 font-display text-2xl text-[#ee4239]">
                {stats.nextExam.days === 0
                  ? 'OGGI!'
                  : stats.nextExam.days === 1
                    ? 'DOMANI'
                    : `TRA ${stats.nextExam.days} GIORNI`}
              </div>
              <div className="mt-1 truncate text-sm font-bold">{stats.nextExam.exam.name}</div>
              <div className="text-xs text-[var(--smemo-text-muted)]">
                {stats.nextExam.exam.examDate} · {stats.nextExam.exam.cfu} CFU
              </div>
            </>
          ) : (
            <div className="mt-3 text-sm font-semibold text-[var(--smemo-text-muted)]">
              Nessun appello in programma 🎉
            </div>
          )}
        </button>

        {/* Media Ponderata */}
        <button
          type="button"
          onClick={() => onNavigate('libretto')}
          className="group rounded-2xl border border-[var(--smemo-border)] bg-[var(--smemo-surface-elevated)] p-4 text-left shadow-2xs transition hover:-translate-y-0.5 hover:border-[#006dff]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--smemo-text-muted)]">
              Media Ponderata
            </span>
            <BrandBurst variant="blue" className="h-5 w-5" />
          </div>
          <div className="mt-2 font-display text-2xl text-[#006dff]">
            {stats.weightedAvg > 0 ? stats.weightedAvg.toFixed(2) : '—'}
            <span className="ml-1 font-sans text-sm font-bold text-[var(--smemo-text-muted)]">
              / 30
            </span>
          </div>
          <div className="mt-1 text-xs font-semibold text-[var(--smemo-text-muted)]">
            Base laurea stimata:{' '}
            <strong className="text-[var(--smemo-text)]">
              {stats.degreeBase > 0 ? `${stats.degreeBase.toFixed(1)} / 110` : '—'}
            </strong>
          </div>
        </button>

        {/* Progresso CFU */}
        <button
          type="button"
          onClick={() => onNavigate('libretto')}
          className="group rounded-2xl border border-[var(--smemo-border)] bg-[var(--smemo-surface-elevated)] p-4 text-left shadow-2xs transition hover:-translate-y-0.5 hover:border-[#fdbd21]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--smemo-text-muted)]">
              CFU Conseguiti
            </span>
            <BrandBurst variant="yellow" className="h-5 w-5" />
          </div>
          <div className="mt-2 font-display text-2xl">
            {stats.totalCfu}
            <span className="ml-1 font-sans text-sm font-bold text-[var(--smemo-text-muted)]">
              / {degreeTargetCfu}
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--smemo-surface)]">
            <div
              className="h-full rounded-full bg-[#fdbd21] transition-all"
              style={{
                width: `${Math.min(100, Math.round((stats.totalCfu / degreeTargetCfu) * 100))}%`,
              }}
            />
          </div>
        </button>

        {/* Flashcard FSRS */}
        <button
          type="button"
          onClick={() => onNavigate('flashcard')}
          className="group rounded-2xl border border-[var(--smemo-border)] bg-[var(--smemo-surface-elevated)] p-4 text-left shadow-2xs transition hover:-translate-y-0.5 hover:border-[#006dff]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--smemo-text-muted)]">
              Ripasso FSRS Oggi
            </span>
            <Layers className="h-5 w-5 text-[#006dff]" />
          </div>
          <div className="mt-2 font-display text-2xl text-[#006dff]">
            {stats.dueCards}
            <span className="ml-1.5 font-sans text-sm font-bold text-[var(--smemo-text-muted)]">
              carte pronte
            </span>
          </div>
          <div className="mt-1 flex items-center gap-1 text-xs font-semibold text-[#006dff]">
            <span>Inizia ripasso scientifico</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </div>
        </button>
      </div>

      {/* GRIGLIA PRINCIPALE: POST-IT FOGLIO A RIGHE + APPUNTI + POMODORO + AGENDA */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Colonna Sinistra (2/3) */}
        <div className="space-y-6 lg:col-span-2">
          {/* Bacheca Post-it ispirata a visual-scrivi-postit.png */}
          <div className="smemo-notebook-paper rounded-3xl border border-[var(--smemo-border)] bg-[var(--smemo-surface-elevated)] p-5 shadow-2xs">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#ee4239] text-white shadow-xs">
                  <Pin className="h-3.5 w-3.5" />
                </span>
                <div>
                  <h2 className="font-display text-lg uppercase text-[#006dff]">Scrivi! · Post-it</h2>
                  <p className="text-xs text-[var(--smemo-text-muted)]">
                    Note al volo prima che ti passino di mente
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleAddPostIt} className="mb-4 flex flex-wrap gap-2">
              <input
                type="text"
                value={newPostIt}
                onChange={(e) => setNewPostIt(e.target.value)}
                placeholder="Es. Chiedere slide lezione 4, iscriversi all'appello..."
                className="min-w-[200px] flex-1 rounded-xl border border-[var(--smemo-border)] bg-[var(--smemo-bg)] px-3.5 py-2 text-sm outline-none focus:border-[#006dff]"
              />
              <div className="flex items-center gap-1 rounded-xl border border-[var(--smemo-border)] bg-[var(--smemo-bg)] px-2">
                {(
                  [
                    ['yellow', '#fdbd21'],
                    ['blue', '#006dff'],
                    ['red', '#ee4239'],
                  ] as const
                ).map(([c, hex]) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setPostItColor(c)}
                    className={cn(
                      'h-5 w-5 rounded-full transition-transform',
                      postItColor === c && 'scale-115 ring-2 ring-slate-900/40'
                    )}
                    style={{ backgroundColor: hex }}
                    aria-label={`Colore ${c}`}
                  />
                ))}
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#006dff] px-4 py-2 text-sm font-bold text-white hover:bg-[#0054cc]"
              >
                <Plus className="h-4 w-4" />
                Attacca
              </button>
            </form>

            {quickNotes.length === 0 ? (
              <p className="py-6 text-center text-sm text-[var(--smemo-text-muted)]">
                Nessun post-it attaccato. Tutto sotto controllo (o ti sei dimenticato qualcosa?).
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {quickNotes.map((qn, i) => (
                  <div
                    key={qn.id}
                    className={cn(
                      'group relative rounded-xl border p-3.5 shadow-xs transition hover:rotate-0',
                      postItStyles[qn.color] ?? postItStyles.yellow,
                      i % 2 === 0 ? '-rotate-[0.6deg]' : 'rotate-[0.6deg]',
                      qn.done && 'opacity-60'
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => togglePostIt(qn.id, qn.done)}
                        className="flex items-start gap-2.5 text-left"
                      >
                        <span
                          className={cn(
                            'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2',
                            qn.done
                              ? 'border-[#006dff] bg-[#006dff] text-white'
                              : 'border-slate-800/40 bg-white/70'
                          )}
                        >
                          {qn.done && <Check className="h-3.5 w-3.5" />}
                        </span>
                        <span className={cn('text-sm font-semibold leading-snug', qn.done && 'line-through')}>
                          {qn.text}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deletePostIt(qn.id)}
                        className="rounded p-1 opacity-40 transition hover:bg-black/10 hover:opacity-100"
                        aria-label="Elimina post-it"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Appunti Recenti */}
          <div className="rounded-2xl border border-[var(--smemo-border)] bg-[var(--smemo-surface-elevated)] p-5 shadow-2xs">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-[#006dff]" />
                <h2 className="text-base font-bold">App-unti recenti</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('appunti')}
                className="text-xs font-bold text-[#006dff] hover:underline"
              >
                Vedi tutti →
              </button>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {notes.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => onNavigate('appunti', n.id)}
                  className="flex items-start gap-3 rounded-xl border border-[var(--smemo-border)] bg-[var(--smemo-bg)] p-3 text-left transition hover:border-[#006dff]"
                >
                  <span className="text-2xl">{n.emoji}</span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-bold">{n.title}</div>
                    <div className="mt-0.5 text-xs font-semibold text-[#006dff]">{n.course}</div>
                    <p className="mt-1 line-clamp-2 text-xs text-[var(--smemo-text-muted)]">
                      {n.plainText || 'Pagina vuota — clicca per scrivere'}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Colonna Destra (1/3): Pomodoro + Prossimi Eventi */}
        <div className="space-y-6">
          <PomodoroWidget />

          <div className="rounded-2xl border border-[var(--smemo-border)] bg-[var(--smemo-surface-elevated)] p-5 shadow-2xs">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarClock className="h-5 w-5 text-[#006dff]" />
                <h3 className="text-base font-bold">In Agenda</h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('calendario')}
                className="text-xs font-bold text-[#006dff] hover:underline"
              >
                Calendario →
              </button>
            </div>

            {events.length === 0 ? (
              <p className="text-xs text-[var(--smemo-text-muted)]">Nessun evento in calendario.</p>
            ) : (
              <div className="space-y-2.5">
                {events.map((ev) => {
                  const dotColor =
                    ev.category === 'appello'
                      ? 'bg-[#ee4239]'
                      : ev.category === 'studio'
                        ? 'bg-[#fdbd21]'
                        : 'bg-[#006dff]';
                  return (
                    <div
                      key={ev.id}
                      onClick={() => onNavigate('calendario')}
                      className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[var(--smemo-border)] bg-[var(--smemo-bg)] p-2.5 transition hover:border-[#006dff]"
                    >
                      <span className={cn('mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full', dotColor)} />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs font-bold">{ev.title}</div>
                        <div className="text-[11px] text-[var(--smemo-text-muted)]">
                          {ev.start} {ev.location ? `· ${ev.location}` : ''}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              onClick={() => onNavigate('libretto')}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--smemo-accent-soft)] py-2 text-xs font-bold text-[#006dff] transition hover:bg-[#006dff]/18"
            >
              <GraduationCap className="h-4 w-4" />
              {stats.activeExamsCount} esami attivi in sessione
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
