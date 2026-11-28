import React, { useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  CheckCircle2,
  Database,
  Download,
  HardDrive,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  db,
  exportWorkspaceBackup,
  importWorkspaceBackup,
  setSetting,
} from '@/db/database';
import { clearWorkspaceData, resetToDemoData } from '@/db/seed';
import type { SmemoriaBackupPayload } from '@/db/types';
import { SmemoriaWordmark, TricolorBar } from '@/components/brand/BrandAssets';

interface SettingsBackupModalProps {
  open: boolean;
  onClose: () => void;
  studentName: string;
  degreeTargetCfu: number;
}

const OPEN_SOURCE_CREDITS = [
  { name: 'BlockNote', license: 'MPL-2.0', role: 'Editor a blocchi stile Notion' },
  { name: 'Excalidraw', license: 'MIT', role: 'Lavagna e schizzi a mano libera' },
  { name: 'dnd-kit', license: 'MIT', role: 'Board Kanban drag & drop' },
  { name: 'TanStack Table + Recharts', license: 'MIT', role: 'Libretto Esami e grafici voti' },
  { name: 'Schedule-X', license: 'MIT', role: 'Calendario lezioni e appelli' },
  { name: 'ts-fsrs', license: 'MIT', role: 'Algoritmo scientifico Flashcard FSRS' },
  { name: 'Orama + cmdk', license: 'Apache-2.0 / MIT', role: 'Ricerca istantanea Ctrl+K' },
  { name: 'Dexie.js + vite-plugin-pwa', license: 'Apache-2.0 / MIT', role: 'IndexedDB offline e PWA' },
];

export const SettingsBackupModal: React.FC<SettingsBackupModalProps> = ({
  open,
  onClose,
  studentName,
  degreeTargetCfu,
}) => {
  const [nameInput, setNameInput] = useState(studentName);
  const [cfuInput, setCfuInput] = useState(String(degreeTargetCfu));
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const counts = useLiveQuery(async () => {
    const [notes, exams, whiteboards, events, flashcards] = await Promise.all([
      db.notes.count(),
      db.exams.count(),
      db.whiteboards.count(),
      db.calendarEvents.count(),
      db.flashcards.count(),
    ]);
    return { notes, exams, whiteboards, events, flashcards };
  }, []);

  if (!open) return null;

  const notify = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 4000);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await setSetting('studentName', nameInput.trim() || 'Studente');
    const cfuNum = Math.max(30, Math.min(360, Number(cfuInput) || 180));
    await setSetting('degreeTargetCfu', String(cfuNum));
    notify('Profilo salvato in locale!');
  };

  const handleExport = async () => {
    const payload = await exportWorkspaceBackup();
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup-${new Date().toISOString().slice(0, 10)}.smemoria.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Backup .smemoria.json scaricato!');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as SmemoriaBackupPayload;
      await importWorkspaceBackup(parsed);
      notify('Backup importato con successo!');
    } catch {
      notify('Errore: file .smemoria.json non valido.');
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleResetDemo = async () => {
    await resetToDemoData();
    notify('Dati Demo universitari ripristinati!');
  };

  const handleClearAll = async () => {
    if (!window.confirm('Vuoi svuotare completamente il diario locale per ripartire da zero?')) {
      return;
    }
    await clearWorkspaceData();
    notify('Diario svuotato. Pronto per i tuoi dati!');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-hidden rounded-2xl border border-[var(--smemo-border)] bg-[var(--smemo-surface-elevated)] shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <TricolorBar className="h-1.5" />

        <div className="flex items-center justify-between border-b border-[var(--smemo-border)] px-6 py-4">
          <div className="flex items-center gap-3">
            <SmemoriaWordmark variant="blue" size="sm" />
            <span className="rounded-full bg-[#006dff]/10 px-2.5 py-0.5 text-xs font-bold text-[#006dff]">
              Livello 0 · Local-First
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[var(--smemo-text-muted)] hover:bg-black/5"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {statusMsg && (
            <div className="flex items-center gap-2 rounded-xl bg-[#006dff]/12 px-4 py-2.5 text-sm font-semibold text-[#006dff]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{statusMsg}</span>
            </div>
          )}

          {/* Stato Privacy & Storage */}
          <div className="rounded-2xl border border-[#006dff]/20 bg-[#006dff]/5 p-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#006dff]" />
              <div className="space-y-1 text-sm">
                <p className="font-bold text-[var(--smemo-text)]">
                  100% Privacy-First · Zero Server · Offline-Ready
                </p>
                <p className="text-[var(--smemo-text-muted)]">
                  Tutti i tuoi dati restano salvati solo in <strong>IndexedDB</strong> su questo
                  dispositivo. Per spostarli tra PC e smartphone usa il backup{' '}
                  <code>.smemoria.json</code>.
                </p>
                {counts && (
                  <div className="flex flex-wrap gap-2 pt-2 text-xs font-semibold">
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/80 px-2.5 py-1 text-slate-700">
                      <Database className="h-3.5 w-3.5 text-[#006dff]" />
                      {counts.notes} Appunti
                    </span>
                    <span className="rounded-full bg-white/80 px-2.5 py-1 text-slate-700">
                      {counts.exams} Esami
                    </span>
                    <span className="rounded-full bg-white/80 px-2.5 py-1 text-slate-700">
                      {counts.whiteboards} Lavagne
                    </span>
                    <span className="rounded-full bg-white/80 px-2.5 py-1 text-slate-700">
                      {counts.events} Eventi
                    </span>
                    <span className="rounded-full bg-white/80 px-2.5 py-1 text-slate-700">
                      {counts.flashcards} Flashcard
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Profilo studente */}
          <form onSubmit={handleSaveProfile} className="space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--smemo-text-muted)]">
              Profilo Universitario
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-xs font-semibold">
                <span>Nome / Soprannome</span>
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="w-full rounded-xl border border-[var(--smemo-border)] bg-[var(--smemo-bg)] px-3 py-2 text-sm outline-none focus:border-[#006dff]"
                />
              </label>
              <label className="space-y-1 text-xs font-semibold">
                <span>Obiettivo CFU Laurea</span>
                <select
                  value={cfuInput}
                  onChange={(e) => setCfuInput(e.target.value)}
                  className="w-full rounded-xl border border-[var(--smemo-border)] bg-[var(--smemo-bg)] px-3 py-2 text-sm outline-none focus:border-[#006dff]"
                >
                  <option value="180">180 CFU (Laurea Triennale)</option>
                  <option value="120">120 CFU (Laurea Magistrale)</option>
                  <option value="300">300 CFU (Ciclo Unico 5 anni)</option>
                  <option value="360">360 CFU (Ciclo Unico 6 anni)</option>
                </select>
              </label>
            </div>
            <button
              type="submit"
              className="rounded-xl bg-[#006dff] px-4 py-2 text-xs font-bold text-white hover:bg-[#0054cc]"
            >
              Salva Profilo
            </button>
          </form>

          {/* Backup & Portabilità */}
          <div className="space-y-3">
            <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[var(--smemo-text-muted)]">
              <HardDrive className="h-4 w-4" />
              Portabilità & Gestione Dati
            </h3>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleExport}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#006dff] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#0054cc]"
              >
                <Download className="h-4 w-4" />
                Esporta .smemoria.json
              </button>

              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex items-center justify-center gap-2 rounded-xl border border-[var(--smemo-border)] bg-[var(--smemo-bg)] px-4 py-2.5 text-sm font-bold transition hover:border-[#006dff]"
              >
                <Upload className="h-4 w-4 text-[#006dff]" />
                Importa Backup JSON
              </button>
              <input
                ref={fileRef}
                type="file"
                accept=".json"
                className="hidden"
                onChange={handleImportFile}
              />

              <button
                type="button"
                onClick={handleResetDemo}
                className="flex items-center justify-center gap-2 rounded-xl border border-[#fdbd21] bg-[#fdbd21]/15 px-4 py-2.5 text-sm font-bold text-amber-950 transition hover:bg-[#fdbd21]/25 dark:text-amber-200"
              >
                <RotateCcw className="h-4 w-4" />
                Ripristina Dati Demo
              </button>

              <button
                type="button"
                onClick={handleClearAll}
                className="flex items-center justify-center gap-2 rounded-xl border border-[#ee4239]/40 bg-[#ee4239]/10 px-4 py-2.5 text-sm font-bold text-[#ee4239] transition hover:bg-[#ee4239]/15"
              >
                <Trash2 className="h-4 w-4" />
                Svuota Diario (Riparti da 0)
              </button>
            </div>
          </div>

          {/* Crediti Open Source */}
          <div className="space-y-2.5">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--smemo-text-muted)]">
              Moduli Open Source Integrati
            </h3>
            <div className="grid gap-2 sm:grid-cols-2">
              {OPEN_SOURCE_CREDITS.map((c) => (
                <div
                  key={c.name}
                  className="rounded-xl border border-[var(--smemo-border)] bg-[var(--smemo-bg)] px-3 py-2 text-xs"
                >
                  <div className="flex items-center justify-between font-bold">
                    <span>{c.name}</span>
                    <span className="rounded bg-[#006dff]/10 px-1.5 py-0.5 text-[10px] text-[#006dff]">
                      {c.license}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[var(--smemo-text-muted)]">{c.role}</div>
                </div>
              ))}
            </div>
            <p className="pt-2 text-xs leading-relaxed text-[var(--smemo-text-muted)]">
              <strong>Posizionamento & Disclaimer:</strong> Smemoria è un progetto universitario
              open source (UNISA · licenza MIT) per la creazione di un prodotto digitale pensato per{' '}
              <strong>Smemoranda</strong>: poiché Smemoranda è un brand consumer fisico e non una
              software house B2B come Notion, l’architettura Local-First gratuita azzera i costi
              server (OPEX ≈ 0 €) e favorisce la retention 19–26 anni. Concept accademico
              indipendente, non affiliato né sponsorizzato dall’azienda.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
