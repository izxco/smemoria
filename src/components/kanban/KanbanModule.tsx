import React, { useMemo, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCorners,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  Calendar,
  CheckCircle2,
  GripVertical,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { db } from '@/db/database';
import type { ExamItem, ExamPriority, ExamStatus } from '@/db/types';
import { cn, daysUntil, uid } from '@/lib/utils';
import { BrandBurst } from '@/components/brand/BrandAssets';

const COLUMNS: {
  id: ExamStatus;
  title: string;
  subtitle: string;
  accent: string;
  burst: 'yellow' | 'blue' | 'red';
}[] = [
  {
    id: 'todo',
    title: 'Da preparare',
    subtitle: 'Prossimi in lista',
    accent: '#fdbd21',
    burst: 'yellow',
  },
  {
    id: 'studying',
    title: 'In corso',
    subtitle: 'Studio attivo',
    accent: '#006dff',
    burst: 'blue',
  },
  {
    id: 'booked',
    title: 'Prenotato',
    subtitle: 'Appello fissato!',
    accent: '#ee4239',
    burst: 'red',
  },
  {
    id: 'passed',
    title: 'Superato',
    subtitle: 'Nel Libretto 🎉',
    accent: '#10b981',
    burst: 'blue',
  },
];

const priorityMeta: Record<ExamPriority, { label: string; burst: 'yellow' | 'blue' | 'red' }> = {
  low: { label: 'Relax', burst: 'yellow' },
  medium: { label: 'Media', burst: 'blue' },
  high: { label: 'Urgente', burst: 'red' },
};

const ExamCardView: React.FC<{
  exam: ExamItem;
  isOverlay?: boolean;
  onDelete?: (id: string) => void;
  onQuickMove?: (id: string, status: ExamStatus) => void;
}> = ({ exam, isOverlay, onDelete, onQuickMove }) => {
  const days = daysUntil(exam.examDate);
  return (
    <div
      className={cn(
        'rounded-2xl border border-[var(--smemo-border)] bg-[var(--smemo-surface-elevated)] p-3.5 shadow-2xs transition',
        isOverlay && 'rotate-1 shadow-xl ring-2 ring-[#006dff]'
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <BrandBurst variant={priorityMeta[exam.priority].burst} className="h-4 w-4 shrink-0" />
          <span className="text-[11px] font-bold uppercase text-[var(--smemo-text-muted)]">
            {exam.cfu} CFU · {priorityMeta[exam.priority].label}
          </span>
        </div>
        {onDelete && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(exam.id);
            }}
            className="rounded p-1 text-[var(--smemo-text-muted)] opacity-50 hover:bg-[#ee4239]/10 hover:text-[#ee4239] hover:opacity-100"
            title="Elimina esame"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <h4 className="mt-1.5 text-sm font-bold leading-snug">{exam.name}</h4>
      {exam.professor && (
        <p className="text-xs text-[var(--smemo-text-muted)]">{exam.professor}</p>
      )}
      {exam.notes && (
        <p className="mt-2 line-clamp-2 rounded-lg bg-[var(--smemo-surface)] px-2.5 py-1.5 text-xs text-[var(--smemo-text-muted)]">
          {exam.notes}
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        {exam.status === 'passed' && exam.grade ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {exam.grade}
            {exam.cumLaude ? ' e Lode' : '/30'}
          </span>
        ) : exam.examDate ? (
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold',
              days !== null && days <= 7 && days >= 0
                ? 'bg-[#ee4239]/15 text-[#ee4239]'
                : 'bg-[#006dff]/10 text-[#006dff]'
            )}
          >
            <Calendar className="h-3 w-3" />
            {exam.examDate}
            {days !== null && days >= 0 ? ` (tra ${days}g)` : ''}
          </span>
        ) : (
          <span className="text-[11px] text-[var(--smemo-text-muted)]">Data da fissare</span>
        )}

        {/* Spostamento rapido accessibile anche da mobile touch */}
        {onQuickMove && (
          <select
            aria-label="Sposta stato esame"
            value={exam.status}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => onQuickMove(exam.id, e.target.value as ExamStatus)}
            className="rounded-lg border border-[var(--smemo-border)] bg-[var(--smemo-bg)] px-1.5 py-0.5 text-[11px] font-semibold outline-none focus:border-[#006dff]"
          >
            {COLUMNS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        )}
      </div>
    </div>
  );
};

const SortableExamCard: React.FC<{
  exam: ExamItem;
  onDelete: (id: string) => void;
  onQuickMove: (id: string, status: ExamStatus) => void;
}> = ({ exam, onDelete, onQuickMove }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: exam.id,
    data: { status: exam.status },
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.35 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className="group relative">
      <div
        {...attributes}
        {...listeners}
        className="absolute top-3 right-8 cursor-grab rounded p-1 text-[var(--smemo-text-muted)] opacity-45 hover:opacity-100 active:cursor-grabbing"
        title="Trascina in un'altra colonna"
      >
        <GripVertical className="h-4 w-4" />
      </div>
      <ExamCardView exam={exam} onDelete={onDelete} onQuickMove={onQuickMove} />
    </div>
  );
};

const KanbanColumn: React.FC<{
  column: (typeof COLUMNS)[number];
  items: ExamItem[];
  onDelete: (id: string) => void;
  onQuickMove: (id: string, status: ExamStatus) => void;
}> = ({ column, items, onDelete, onQuickMove }) => {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'flex min-h-[420px] flex-col rounded-2xl border border-[var(--smemo-border)] bg-[var(--smemo-surface)] p-3.5 transition-colors',
        isOver && 'border-[#006dff] bg-[#006dff]/6'
      )}
    >
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className="h-3 w-3 rounded-full"
            style={{ backgroundColor: column.accent }}
          />
          <div>
            <h3 className="text-sm font-extrabold">{column.title}</h3>
            <p className="text-[11px] text-[var(--smemo-text-muted)]">{column.subtitle}</p>
          </div>
        </div>
        <span className="rounded-full bg-[var(--smemo-surface-elevated)] px-2.5 py-0.5 text-xs font-bold border border-[var(--smemo-border)]">
          {items.length}
        </span>
      </div>

      <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
        <div className="flex-1 space-y-2.5">
          {items.map((exam) => (
            <SortableExamCard
              key={exam.id}
              exam={exam}
              onDelete={onDelete}
              onQuickMove={onQuickMove}
            />
          ))}
          {items.length === 0 && (
            <div className="flex h-24 items-center justify-center rounded-xl border border-dashed border-[var(--smemo-border)] text-xs text-[var(--smemo-text-muted)]">
              Trascina un esame qui
            </div>
          )}
        </div>
      </SortableContext>
    </div>
  );
};

export const KanbanModule: React.FC = () => {
  const exams = useLiveQuery(() => db.exams.orderBy('order').toArray(), []) ?? [];
  const [activeId, setActiveId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [gradePromptExam, setGradePromptExam] = useState<ExamItem | null>(null);
  const [gradeValue, setGradeValue] = useState('28');
  const [laudeValue, setLaudeValue] = useState(false);

  const [form, setForm] = useState({
    name: '',
    professor: '',
    cfu: '9',
    examDate: '',
    priority: 'medium' as ExamPriority,
    status: 'todo' as ExamStatus,
    notes: '',
  });

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  const grouped = useMemo(() => {
    const map: Record<ExamStatus, ExamItem[]> = {
      todo: [],
      studying: [],
      booked: [],
      passed: [],
    };
    for (const ex of exams) {
      map[ex.status]?.push(ex);
    }
    return map;
  }, [exams]);

  const activeExam = exams.find((e) => e.id === activeId) ?? null;

  const moveExamToStatus = async (examId: string, nextStatus: ExamStatus) => {
    const target = exams.find((e) => e.id === examId);
    if (!target || target.status === nextStatus) return;

    if (nextStatus === 'passed' && target.grade === null) {
      setGradePromptExam(target);
      setGradeValue('28');
      setLaudeValue(false);
      return;
    }

    await db.exams.update(examId, {
      status: nextStatus,
      updatedAt: Date.now(),
    });
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(String(event.active.id));
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;

    const overId = String(over.id);
    let targetStatus: ExamStatus | null = null;

    if (COLUMNS.some((c) => c.id === overId)) {
      targetStatus = overId as ExamStatus;
    } else {
      const overExam = exams.find((e) => e.id === overId);
      if (overExam) targetStatus = overExam.status;
    }

    if (targetStatus) {
      await moveExamToStatus(String(active.id), targetStatus);
    }
  };

  const handleConfirmGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gradePromptExam) return;
    const numeric = Math.max(18, Math.min(30, Number(gradeValue) || 18));
    await db.exams.update(gradePromptExam.id, {
      status: 'passed',
      grade: numeric,
      cumLaude: numeric === 30 ? laudeValue : false,
      updatedAt: Date.now(),
    });
    setGradePromptExam(null);
  };

  const handleAddExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    await db.exams.add({
      id: uid('exam'),
      name: form.name.trim(),
      professor: form.professor.trim(),
      cfu: Math.max(1, Math.min(30, Number(form.cfu) || 6)),
      semester: 'Sessione corrente',
      status: form.status,
      grade: form.status === 'passed' ? 28 : null,
      cumLaude: false,
      examDate: form.examDate || null,
      priority: form.priority,
      notes: form.notes.trim(),
      order: exams.length,
      updatedAt: Date.now(),
    });
    setForm({
      name: '',
      professor: '',
      cfu: '9',
      examDate: '',
      priority: 'medium',
      status: 'todo',
      notes: '',
    });
    setShowAdd(false);
  };

  const handleDeleteExam = async (id: string) => {
    if (!window.confirm('Eliminare questo esame dalla board e dal libretto?')) return;
    await db.exams.delete(id);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl uppercase text-[#006dff]">
            NON SALTARE PIÙ NESSUN APPELLO (O QUASI)
          </h1>
          <p className="text-sm text-[var(--smemo-text-muted)]">
            Trascina gli esami tra le colonne (powered by <strong>dnd-kit</strong>) — quando li sposti in{' '}
            <strong>Superato</strong> aggiornano in automatico il tuo Libretto!
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#006dff] px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#0054cc]"
        >
          <Plus className="h-4 w-4" />
          Aggiungi Esame
        </button>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {COLUMNS.map((col) => (
            <KanbanColumn
              key={col.id}
              column={col}
              items={grouped[col.id]}
              onDelete={handleDeleteExam}
              onQuickMove={moveExamToStatus}
            />
          ))}
        </div>

        <DragOverlay>
          {activeExam ? <ExamCardView exam={activeExam} isOverlay /> : null}
        </DragOverlay>
      </DndContext>

      {/* Modale Aggiungi Esame */}
      {showAdd && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
          onClick={() => setShowAdd(false)}
        >
          <form
            onSubmit={handleAddExam}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-2xl border border-[var(--smemo-border)] bg-[var(--smemo-surface-elevated)] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg uppercase text-[#006dff]">Nuovo Esame</h3>
              <button type="button" onClick={() => setShowAdd(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <input
                required
                placeholder="Nome esame (es. Sistemi Operativi)"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-[var(--smemo-border)] bg-[var(--smemo-bg)] px-3.5 py-2 outline-none focus:border-[#006dff]"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder="Docente"
                  value={form.professor}
                  onChange={(e) => setForm({ ...form, professor: e.target.value })}
                  className="rounded-xl border border-[var(--smemo-border)] bg-[var(--smemo-bg)] px-3.5 py-2 outline-none focus:border-[#006dff]"
                />
                <input
                  type="number"
                  min={1}
                  max={30}
                  placeholder="CFU"
                  value={form.cfu}
                  onChange={(e) => setForm({ ...form, cfu: e.target.value })}
                  className="rounded-xl border border-[var(--smemo-border)] bg-[var(--smemo-bg)] px-3.5 py-2 outline-none focus:border-[#006dff]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="date"
                  value={form.examDate}
                  onChange={(e) => setForm({ ...form, examDate: e.target.value })}
                  className="rounded-xl border border-[var(--smemo-border)] bg-[var(--smemo-bg)] px-3 py-2 outline-none focus:border-[#006dff]"
                />
                <select
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value as ExamPriority })}
                  className="rounded-xl border border-[var(--smemo-border)] bg-[var(--smemo-bg)] px-3 py-2 outline-none focus:border-[#006dff]"
                >
                  <option value="low">Priorità Relax</option>
                  <option value="medium">Priorità Media</option>
                  <option value="high">Priorità Urgente</option>
                </select>
              </div>
              <textarea
                rows={2}
                placeholder="Note appello, argomenti chiave..."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="w-full rounded-xl border border-[var(--smemo-border)] bg-[var(--smemo-bg)] px-3.5 py-2 outline-none focus:border-[#006dff]"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="rounded-xl border border-[var(--smemo-border)] px-4 py-2 text-xs font-bold"
              >
                Annulla
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#006dff] px-4 py-2 text-xs font-bold text-white hover:bg-[#0054cc]"
              >
                Salva Esame
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modale Registrazione Voto quando sposti in Superato */}
      {gradePromptExam && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
          onClick={() => setGradePromptExam(null)}
        >
          <form
            onSubmit={handleConfirmGrade}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm space-y-4 rounded-2xl border border-[var(--smemo-border)] bg-[var(--smemo-surface-elevated)] p-6 shadow-2xl"
          >
            <h3 className="font-display text-lg uppercase text-[#006dff]">
              Esame superato! 🎉
            </h3>
            <p className="text-sm text-[var(--smemo-text-muted)]">
              Inserisci il voto di <strong>{gradePromptExam.name}</strong> per aggiornare subito il
              Libretto e la media ponderata:
            </p>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min={18}
                max={30}
                required
                value={gradeValue}
                onChange={(e) => setGradeValue(e.target.value)}
                className="w-24 rounded-xl border border-[var(--smemo-border)] bg-[var(--smemo-bg)] px-3 py-2 text-center font-display text-xl outline-none focus:border-[#006dff]"
              />
              {Number(gradeValue) === 30 && (
                <label className="flex items-center gap-2 text-sm font-bold">
                  <input
                    type="checkbox"
                    checked={laudeValue}
                    onChange={(e) => setLaudeValue(e.target.checked)}
                    className="h-4 w-4 accent-[#006dff]"
                  />
                  Con Lode!
                </label>
              )}
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setGradePromptExam(null)}
                className="rounded-xl border border-[var(--smemo-border)] px-4 py-2 text-xs font-bold"
              >
                Annulla
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#006dff] px-4 py-2 text-xs font-bold text-white hover:bg-[#0054cc]"
              >
                Registra nel Libretto
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
