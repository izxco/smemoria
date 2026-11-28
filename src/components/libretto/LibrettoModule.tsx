import React, { useMemo, useState } from 'react';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
  type SortingState,
} from '@tanstack/react-table';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowUpDown,
  Award,
  Calculator,
  CheckCircle2,
  Plus,
  Search,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { db } from '@/db/database';
import type { ExamItem, ExamStatus } from '@/db/types';
import { cn, uid } from '@/lib/utils';

const columnHelper = createColumnHelper<ExamItem>();

const STATUS_BADGE: Record<ExamStatus, { label: string; cls: string }> = {
  todo: { label: 'Da preparare', cls: 'bg-[#fdbd21]/20 text-amber-900 dark:text-amber-200' },
  studying: { label: 'In corso', cls: 'bg-[#006dff]/15 text-[#006dff]' },
  booked: { label: 'Prenotato', cls: 'bg-[#ee4239]/15 text-[#ee4239]' },
  passed: { label: 'Superato', cls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' },
};

export const LibrettoModule: React.FC<{ degreeTargetCfu: number }> = ({ degreeTargetCfu }) => {
  const exams = useLiveQuery(() => db.exams.toArray(), []) ?? [];
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [simGrade, setSimGrade] = useState('28');
  const [simCfu, setSimCfu] = useState('9');

  // Nuovo esame rapido già superato
  const [quickName, setQuickName] = useState('');
  const [quickCfu, setQuickCfu] = useState('6');
  const [quickGrade, setQuickGrade] = useState('28');
  const [quickLaude, setQuickLaude] = useState(false);

  const metrics = useMemo(() => {
    const passed = exams
      .filter((e) => e.status === 'passed' && e.grade !== null)
      .sort((a, b) => (a.examDate ?? '').localeCompare(b.examDate ?? ''));

    const count = passed.length;
    const totalCfu = passed.reduce((s, e) => s + e.cfu, 0);
    const arithAvg = count > 0 ? passed.reduce((s, e) => s + (e.grade ?? 0), 0) / count : 0;
    const weightedAvg =
      totalCfu > 0 ? passed.reduce((s, e) => s + (e.grade ?? 0) * e.cfu, 0) / totalCfu : 0;
    const degreeBase = weightedAvg > 0 ? (weightedAvg * 110) / 30 : 0;

    // Simulatore prossimo voto
    const nextG = Math.max(18, Math.min(30, Number(simGrade) || 28));
    const nextC = Math.max(1, Math.min(30, Number(simCfu) || 9));
    const simWeighted =
      (passed.reduce((s, e) => s + (e.grade ?? 0) * e.cfu, 0) + nextG * nextC) /
      (totalCfu + nextC);

    // Serie per Recharts (media ponderata progressiva)
    let cumWeighted = 0;
    let cumCfu = 0;
    const chartData = passed.map((ex) => {
      cumWeighted += (ex.grade ?? 0) * ex.cfu;
      cumCfu += ex.cfu;
      return {
        name: ex.name.length > 14 ? `${ex.name.slice(0, 14)}…` : ex.name,
        voto: ex.grade ?? 0,
        media: Number((cumWeighted / cumCfu).toFixed(2)),
      };
    });

    return { count, totalCfu, arithAvg, weightedAvg, degreeBase, simWeighted, chartData };
  }, [exams, simGrade, simCfu]);

  const handleGradeChange = async (exam: ExamItem, value: string) => {
    if (!value) {
      await db.exams.update(exam.id, { grade: null, cumLaude: false, status: 'studying' });
      return;
    }
    const g = Math.max(18, Math.min(30, Number(value)));
    if (Number.isNaN(g)) return;
    await db.exams.update(exam.id, {
      grade: g,
      status: 'passed',
      cumLaude: g === 30 ? exam.cumLaude : false,
      updatedAt: Date.now(),
    });
  };

  const columns = useMemo(
    () => [
      columnHelper.accessor('name', {
        header: 'Insegnamento',
        cell: (info) => (
          <div>
            <div className="font-bold">{info.getValue()}</div>
            <div className="text-xs text-[var(--smemo-text-muted)]">
              {info.row.original.professor || info.row.original.semester}
            </div>
          </div>
        ),
      }),
      columnHelper.accessor('cfu', {
        header: 'CFU',
        cell: (info) => (
          <span className="rounded-lg bg-[var(--smemo-surface)] px-2.5 py-1 text-xs font-extrabold">
            {info.getValue()}
          </span>
        ),
      }),
      columnHelper.accessor('status', {
        header: 'Stato',
        cell: (info) => {
          const st = STATUS_BADGE[info.getValue()];
          return (
            <span className={cn('rounded-full px-2.5 py-1 text-xs font-bold', st.cls)}>
              {st.label}
            </span>
          );
        },
      }),
      columnHelper.accessor('grade', {
        header: 'Voto',
        cell: (info) => {
          const ex = info.row.original;
          return (
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min={18}
                max={30}
                placeholder="—"
                value={ex.grade ?? ''}
                onChange={(e) => handleGradeChange(ex, e.target.value)}
                className="w-16 rounded-lg border border-[var(--smemo-border)] bg-[var(--smemo-bg)] px-2 py-1 text-center text-sm font-bold outline-none focus:border-[#006dff]"
              />
              {ex.grade === 30 && (
                <button
                  type="button"
                  onClick={() => db.exams.update(ex.id, { cumLaude: !ex.cumLaude })}
                  className={cn(
                    'rounded-md px-1.5 py-1 text-[10px] font-extrabold transition',
                    ex.cumLaude
                      ? 'bg-[#fdbd21] text-slate-950'
                      : 'border border-[var(--smemo-border)] text-[var(--smemo-text-muted)]'
                  )}
                  title="Attiva/Disattiva Lode"
                >
                  LODE
                </button>
              )}
            </div>
          );
        },
      }),
      columnHelper.accessor('examDate', {
        header: 'Data',
        cell: (info) => (
          <span className="text-xs text-[var(--smemo-text-muted)]">
            {info.getValue() || '—'}
          </span>
        ),
      }),
      columnHelper.display({
        id: 'actions',
        header: '',
        cell: (info) => (
          <button
            type="button"
            onClick={() => {
              if (window.confirm(`Eliminare "${info.row.original.name}" dal libretto?`)) {
                db.exams.delete(info.row.original.id);
              }
            }}
            className="rounded-lg p-1.5 text-[var(--smemo-text-muted)] hover:bg-[#ee4239]/10 hover:text-[#ee4239]"
            title="Elimina"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        ),
      }),
    ],
    []
  );

  const table = useReactTable({
    data: exams,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  const handleQuickAddPassed = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickName.trim()) return;
    const g = Math.max(18, Math.min(30, Number(quickGrade) || 28));
    await db.exams.add({
      id: uid('exam'),
      name: quickName.trim(),
      professor: '',
      cfu: Math.max(1, Math.min(30, Number(quickCfu) || 6)),
      semester: 'Libretto',
      status: 'passed',
      grade: g,
      cumLaude: g === 30 && quickLaude,
      examDate: new Date().toISOString().slice(0, 10),
      priority: 'low',
      notes: '',
      order: exams.length,
      updatedAt: Date.now(),
    });
    setQuickName('');
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-8">
      <div>
        <h1 className="font-display text-2xl uppercase text-[#006dff]">LIBRETTO ESAMI & MEDIA</h1>
        <p className="text-sm text-[var(--smemo-text-muted)]">
          Tabella interattiva (<strong>TanStack Table</strong>) + andamento voti (
          <strong>Recharts</strong>) + simulatore voto di laurea in tempo reale.
        </p>
      </div>

      {/* KPI Libretto */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[var(--smemo-border)] bg-[var(--smemo-surface-elevated)] p-4">
          <div className="text-xs font-bold uppercase text-[var(--smemo-text-muted)]">
            Media Ponderata
          </div>
          <div className="mt-1 font-display text-3xl text-[#006dff]">
            {metrics.weightedAvg > 0 ? metrics.weightedAvg.toFixed(2) : '—'}
          </div>
          <div className="text-xs text-[var(--smemo-text-muted)]">
            Aritmetica: {metrics.arithAvg > 0 ? metrics.arithAvg.toFixed(2) : '—'}
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--smemo-border)] bg-[var(--smemo-surface-elevated)] p-4">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-[var(--smemo-text-muted)]">
            <span>Voto Base Laurea</span>
            <Award className="h-4 w-4 text-[#fdbd21]" />
          </div>
          <div className="mt-1 font-display text-3xl text-[#ee4239]">
            {metrics.degreeBase > 0 ? metrics.degreeBase.toFixed(1) : '—'}
            <span className="ml-1 font-sans text-sm text-[var(--smemo-text-muted)]">/ 110</span>
          </div>
          <div className="text-xs text-[var(--smemo-text-muted)]">
            Formula: (Media × 110) / 30
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--smemo-border)] bg-[var(--smemo-surface-elevated)] p-4">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-[var(--smemo-text-muted)]">
            <span>CFU Superati</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="mt-1 font-display text-3xl">
            {metrics.totalCfu}
            <span className="ml-1 font-sans text-sm text-[var(--smemo-text-muted)]">
              / {degreeTargetCfu}
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--smemo-surface)]">
            <div
              className="h-full rounded-full bg-[#006dff]"
              style={{
                width: `${Math.min(100, Math.round((metrics.totalCfu / degreeTargetCfu) * 100))}%`,
              }}
            />
          </div>
        </div>

        {/* Simulatore prossimo esame */}
        <div className="rounded-2xl border border-[#fdbd21] bg-[#fdbd21]/12 p-4">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase">
            <Calculator className="h-4 w-4 text-[#006dff]" />
            <span>Simula Prossimo Voto</span>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <input
              type="number"
              min={18}
              max={30}
              value={simGrade}
              onChange={(e) => setSimGrade(e.target.value)}
              className="w-16 rounded-lg border border-[var(--smemo-border)] bg-[var(--smemo-bg)] px-2 py-1 text-center text-xs font-bold"
              title="Voto ipotetico"
            />
            <span className="text-xs font-semibold">×</span>
            <input
              type="number"
              min={1}
              max={30}
              value={simCfu}
              onChange={(e) => setSimCfu(e.target.value)}
              className="w-16 rounded-lg border border-[var(--smemo-border)] bg-[var(--smemo-bg)] px-2 py-1 text-center text-xs font-bold"
              title="CFU esame"
            />
            <span className="text-xs font-semibold">CFU</span>
          </div>
          <div className="mt-2 text-xs font-bold">
            Nuova media:{' '}
            <span className="text-base text-[#006dff]">
              {metrics.simWeighted > 0 ? metrics.simWeighted.toFixed(2) : '—'}
            </span>
          </div>
        </div>
      </div>

      {/* Grafico Recharts + Form aggiunta rapida */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-[var(--smemo-border)] bg-[var(--smemo-surface-elevated)] p-5 lg:col-span-2">
          <div className="mb-3 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-[#006dff]" />
            <h2 className="text-base font-bold">Andamento Voti & Media Ponderata</h2>
          </div>
          {metrics.chartData.length === 0 ? (
            <div className="flex h-52 items-center justify-center text-sm text-[var(--smemo-text-muted)]">
              Inserisci almeno un esame superato per visualizzare il grafico.
            </div>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={metrics.chartData}>
                  <defs>
                    <linearGradient id="smemoBlueGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#006dff" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#006dff" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.25)" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis domain={[18, 31]} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="voto"
                    name="Voto esame"
                    stroke="#006dff"
                    strokeWidth={2.5}
                    fill="url(#smemoBlueGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="media"
                    name="Media ponderata"
                    stroke="#ee4239"
                    strokeWidth={2}
                    fill="none"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Registra Esame Superato */}
        <form
          onSubmit={handleQuickAddPassed}
          className="flex flex-col justify-between rounded-2xl border border-[var(--smemo-border)] bg-[var(--smemo-surface-elevated)] p-5"
        >
          <div className="space-y-3">
            <h2 className="text-base font-bold">Registra Voto Veloce</h2>
            <input
              required
              placeholder="Nome esame (es. Fisica 1)"
              value={quickName}
              onChange={(e) => setQuickName(e.target.value)}
              className="w-full rounded-xl border border-[var(--smemo-border)] bg-[var(--smemo-bg)] px-3.5 py-2 text-sm outline-none focus:border-[#006dff]"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <label className="space-y-1 text-xs font-bold">
                <span>CFU</span>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={quickCfu}
                  onChange={(e) => setQuickCfu(e.target.value)}
                  className="w-full rounded-xl border border-[var(--smemo-border)] bg-[var(--smemo-bg)] px-3 py-2 text-sm"
                />
              </label>
              <label className="space-y-1 text-xs font-bold">
                <span>Voto (18–30)</span>
                <input
                  type="number"
                  min={18}
                  max={30}
                  value={quickGrade}
                  onChange={(e) => setQuickGrade(e.target.value)}
                  className="w-full rounded-xl border border-[var(--smemo-border)] bg-[var(--smemo-bg)] px-3 py-2 text-sm"
                />
              </label>
            </div>
            {Number(quickGrade) === 30 && (
              <label className="flex items-center gap-2 text-xs font-bold">
                <input
                  type="checkbox"
                  checked={quickLaude}
                  onChange={(e) => setQuickLaude(e.target.checked)}
                  className="h-4 w-4 accent-[#006dff]"
                />
                30 e Lode!
              </label>
            )}
          </div>
          <button
            type="submit"
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#006dff] py-2.5 text-sm font-bold text-white hover:bg-[#0054cc]"
          >
            <Plus className="h-4 w-4" />
            Aggiungi al Libretto
          </button>
        </form>
      </div>

      {/* Tabella TanStack Table */}
      <div className="overflow-hidden rounded-2xl border border-[var(--smemo-border)] bg-[var(--smemo-surface-elevated)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--smemo-border)] px-5 py-3.5">
          <h2 className="text-base font-bold">Tutti gli Esami ({exams.length})</h2>
          <div className="flex items-center gap-2 rounded-xl border border-[var(--smemo-border)] bg-[var(--smemo-bg)] px-3 py-1.5">
            <Search className="h-4 w-4 text-[var(--smemo-text-muted)]" />
            <input
              value={globalFilter}
              onChange={(e) => setGlobalFilter(e.target.value)}
              placeholder="Filtra per nome o docente..."
              className="bg-transparent text-xs outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--smemo-border)] bg-[var(--smemo-surface)] text-xs font-bold uppercase text-[var(--smemo-text-muted)]">
              {table.getHeaderGroups().map((hg) => (
                <tr key={hg.id}>
                  {hg.headers.map((header) => (
                    <th key={header.id} className="px-4 py-3">
                      {header.isPlaceholder ? null : (
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          className="inline-flex items-center gap-1 hover:text-[#006dff]"
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {header.column.getCanSort() && <ArrowUpDown className="h-3 w-3 opacity-60" />}
                        </button>
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-[var(--smemo-border)]">
              {table.getRowModel().rows.map((row) => (
                <tr key={row.id} className="hover:bg-[var(--smemo-surface)]/70">
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-4 py-3">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
