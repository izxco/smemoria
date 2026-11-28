import React, { Suspense, lazy, useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Download, Menu, Search } from 'lucide-react';
import { db, exportWorkspaceBackup, setSetting } from '@/db/database';
import { ensureSeeded } from '@/db/seed';
import type { SmemoThemeId } from '@/data/brandCopy';
import type { SectionId } from '@/types/navigation';
import { uid } from '@/lib/utils';
import {
  SmemoriaBulbIcon,
  SmemoriaWordmark,
  TricolorBar,
} from '@/components/brand/BrandAssets';
import { Sidebar } from '@/components/layout/Sidebar';
import { SettingsBackupModal } from '@/components/layout/SettingsBackupModal';
import { CommandPalette } from '@/components/search/CommandPalette';
import { DashboardOggi } from '@/components/dashboard/DashboardOggi';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';

// Lazy loading dei moduli pesanti per mantenere il primo caricamento istantaneo su GitHub Pages
const NotesModule = lazy(() =>
  import('@/components/notes/NotesModule').then((m) => ({ default: m.NotesModule }))
);
const WhiteboardModule = lazy(() =>
  import('@/components/whiteboard/WhiteboardModule').then((m) => ({
    default: m.WhiteboardModule,
  }))
);
const KanbanModule = lazy(() =>
  import('@/components/kanban/KanbanModule').then((m) => ({ default: m.KanbanModule }))
);
const LibrettoModule = lazy(() =>
  import('@/components/libretto/LibrettoModule').then((m) => ({ default: m.LibrettoModule }))
);
const CalendarModule = lazy(() =>
  import('@/components/calendar/CalendarModule').then((m) => ({ default: m.CalendarModule }))
);
const FlashcardModule = lazy(() =>
  import('@/components/flashcards/FlashcardModule').then((m) => ({ default: m.FlashcardModule }))
);

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const ModuleLoader: React.FC = () => (
  <div className="flex h-72 flex-col items-center justify-center gap-3 text-sm font-bold text-[#006dff]">
    <SmemoriaBulbIcon className="h-10 w-10 animate-pulse" />
    <span>Caricamento modulo Smemoria...</span>
  </div>
);

export function App() {
  const [ready, setReady] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId>('oggi');
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [selectedBoardId, setSelectedBoardId] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    ensureSeeded().finally(() => setReady(true));
  }, []);

  // Supporto bottone "Installa PWA" su PC/Android
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const settings = useLiveQuery(() => db.settings.toArray(), []) ?? [];
  const theme = (settings.find((s) => s.key === 'theme')?.value as SmemoThemeId) || 'classic';
  const studentName = settings.find((s) => s.key === 'studentName')?.value || 'Studente Demo';
  const degreeTargetCfu = Number(settings.find((s) => s.key === 'degreeTargetCfu')?.value) || 180;
  const isDark = theme === 'dark-punk';

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const dueFlashcardsCount =
    useLiveQuery(async () => {
      const all = await db.flashcards.toArray();
      return all.filter((f) => f.dueAt <= Date.now()).length;
    }, []) ?? 0;

  const activeExamsCount =
    useLiveQuery(async () => {
      const all = await db.exams.toArray();
      return all.filter((e) => e.status !== 'passed').length;
    }, []) ?? 0;

  const handleChangeTheme = async (next: SmemoThemeId) => {
    await setSetting('theme', next);
  };

  const handleNavigate = (section: SectionId, targetId?: string) => {
    setActiveSection(section);
    if (section === 'appunti' && targetId) setSelectedNoteId(targetId);
    if (section === 'lavagna' && targetId) setSelectedBoardId(targetId);
  };

  const handleCreateNote = async () => {
    const now = Date.now();
    const id = uid('note');
    await db.notes.add({
      id,
      title: 'Nuovi App-unti',
      emoji: '💡',
      course: 'Corso',
      blocksJson: JSON.stringify([{ type: 'paragraph', content: '' }]),
      plainText: '',
      pinned: false,
      createdAt: now,
      updatedAt: now,
    });
    setSelectedNoteId(id);
    setActiveSection('appunti');
  };

  const handleCreateWhiteboard = async () => {
    const id = uid('wb');
    await db.whiteboards.add({
      id,
      title: 'Nuova Lavagna',
      course: 'Appunti visivi',
      sceneJson: JSON.stringify({ elements: [], appState: { viewBackgroundColor: '#ffffff' } }),
      updatedAt: Date.now(),
    });
    setSelectedBoardId(id);
    setActiveSection('lavagna');
  };

  const handleQuickExport = async () => {
    const payload = await exportWorkspaceBackup();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup-${new Date().toISOString().slice(0, 10)}.smemoria.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleInstallPwa = async () => {
    if (!installEvent) return;
    await installEvent.prompt();
    setInstallEvent(null);
  };

  if (!ready) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4 bg-white">
        <SmemoriaBulbIcon className="h-14 w-14 animate-bounce" />
        <SmemoriaWordmark variant="blue" size="xl" showTricolor />
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[var(--smemo-bg)] text-[var(--smemo-text)]">
      <TricolorBar className="h-1.5" />

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <Sidebar
          activeSection={activeSection}
          onSelectSection={setActiveSection}
          theme={theme}
          onChangeTheme={handleChangeTheme}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          dueFlashcardsCount={dueFlashcardsCount}
          activeExamsCount={activeExamsCount}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          {/* Header mobile + barra Install PWA */}
          <header className="flex items-center justify-between border-b border-[var(--smemo-border)] bg-[var(--smemo-surface-elevated)] px-4 py-2.5 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-xl p-2 hover:bg-black/5"
              aria-label="Apri menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2">
              <SmemoriaBulbIcon className="h-7 w-7" color={isDark ? '#ffffff' : '#006dff'} />
              <SmemoriaWordmark variant={isDark ? 'white' : 'blue'} size="sm" />
            </div>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="rounded-xl p-2 text-[#006dff] hover:bg-[#006dff]/10"
              aria-label="Cerca"
            >
              <Search className="h-5 w-5" />
            </button>
          </header>

          {installEvent && (
            <div className="flex items-center justify-between gap-3 border-b border-[#006dff]/20 bg-[#006dff]/8 px-5 py-2 text-xs font-bold">
              <span>Installa Smemoria sul tuo dispositivo per usarla anche offline come app!</span>
              <button
                type="button"
                onClick={handleInstallPwa}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#006dff] px-3 py-1 text-white"
              >
                <Download className="h-3.5 w-3.5" />
                Installa PWA
              </button>
            </div>
          )}

          {/* Area Contenuto Principale */}
          <main className="flex-1 overflow-y-auto p-4 sm:p-6">
            <ErrorBoundary>
              <Suspense fallback={<ModuleLoader />}>
                {activeSection === 'oggi' && (
                  <DashboardOggi
                    studentName={studentName}
                    degreeTargetCfu={degreeTargetCfu}
                    onNavigate={handleNavigate}
                    onCreateNote={handleCreateNote}
                  />
                )}
                {activeSection === 'appunti' && (
                  <NotesModule
                    selectedNoteId={selectedNoteId}
                    onSelectNoteId={setSelectedNoteId}
                    isDark={isDark}
                  />
                )}
                {activeSection === 'lavagna' && (
                  <WhiteboardModule
                    selectedBoardId={selectedBoardId}
                    onSelectBoardId={setSelectedBoardId}
                    isDark={isDark}
                  />
                )}
                {activeSection === 'kanban' && <KanbanModule />}
                {activeSection === 'libretto' && (
                  <LibrettoModule degreeTargetCfu={degreeTargetCfu} />
                )}
                {activeSection === 'calendario' && <CalendarModule isDark={isDark} />}
                {activeSection === 'flashcard' && <FlashcardModule />}
              </Suspense>
            </ErrorBoundary>
          </main>
        </div>
      </div>

      {/* Command Palette Ctrl+K (Orama + cmdk) */}
      <CommandPalette
        open={searchOpen}
        onOpenChange={setSearchOpen}
        onNavigate={handleNavigate}
        onCreateNote={handleCreateNote}
        onCreateWhiteboard={handleCreateWhiteboard}
        onOpenSettings={() => setSettingsOpen(true)}
        onExportBackup={handleQuickExport}
      />

      {/* Modale Impostazioni, Backup JSON e Crediti */}
      <SettingsBackupModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        studentName={studentName}
        degreeTargetCfu={degreeTargetCfu}
      />
    </div>
  );
}

export default App;
