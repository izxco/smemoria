import Dexie, { type Table } from 'dexie';
import type {
  CalendarEventItem,
  ExamItem,
  FlashcardItem,
  NotePage,
  QuickNoteItem,
  SettingEntry,
  SmemoriaBackupPayload,
  WhiteboardDoc,
} from './types';

export class SmemoriaDB extends Dexie {
  notes!: Table<NotePage, string>;
  exams!: Table<ExamItem, string>;
  whiteboards!: Table<WhiteboardDoc, string>;
  calendarEvents!: Table<CalendarEventItem, string>;
  flashcards!: Table<FlashcardItem, string>;
  quickNotes!: Table<QuickNoteItem, string>;
  settings!: Table<SettingEntry, string>;

  constructor() {
    super('SmemoriaLocalDB');
    this.version(1).stores({
      notes: 'id, title, course, pinned, updatedAt',
      exams: 'id, name, status, examDate, priority, order, updatedAt',
      whiteboards: 'id, title, course, updatedAt',
      calendarEvents: 'id, start, category',
      flashcards: 'id, deck, dueAt, createdAt',
      quickNotes: 'id, done, createdAt',
      settings: 'key',
    });
  }
}

export const db = new SmemoriaDB();

export async function getSetting(key: string, fallback: string): Promise<string> {
  const row = await db.settings.get(key);
  return row ? row.value : fallback;
}

export async function setSetting(key: string, value: string): Promise<void> {
  await db.settings.put({ key, value });
}

export async function exportWorkspaceBackup(): Promise<SmemoriaBackupPayload> {
  const [notes, exams, whiteboards, calendarEvents, flashcards, quickNotes, settings] =
    await Promise.all([
      db.notes.toArray(),
      db.exams.toArray(),
      db.whiteboards.toArray(),
      db.calendarEvents.toArray(),
      db.flashcards.toArray(),
      db.quickNotes.toArray(),
      db.settings.toArray(),
    ]);

  return {
    app: 'Smemoria',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    data: {
      notes,
      exams,
      whiteboards,
      calendarEvents,
      flashcards,
      quickNotes,
      settings,
    },
  };
}

export async function importWorkspaceBackup(payload: SmemoriaBackupPayload): Promise<void> {
  if (!payload || payload.app !== 'Smemoria' || !payload.data) {
    throw new Error('File di backup Smemoria non valido.');
  }

  await db.transaction(
    'rw',
    [
      db.notes,
      db.exams,
      db.whiteboards,
      db.calendarEvents,
      db.flashcards,
      db.quickNotes,
      db.settings,
    ],
    async () => {
      await Promise.all([
        db.notes.clear(),
        db.exams.clear(),
        db.whiteboards.clear(),
        db.calendarEvents.clear(),
        db.flashcards.clear(),
        db.quickNotes.clear(),
        db.settings.clear(),
      ]);

      if (payload.data.notes?.length) await db.notes.bulkAdd(payload.data.notes);
      if (payload.data.exams?.length) await db.exams.bulkAdd(payload.data.exams);
      if (payload.data.whiteboards?.length) await db.whiteboards.bulkAdd(payload.data.whiteboards);
      if (payload.data.calendarEvents?.length)
        await db.calendarEvents.bulkAdd(payload.data.calendarEvents);
      if (payload.data.flashcards?.length) await db.flashcards.bulkAdd(payload.data.flashcards);
      if (payload.data.quickNotes?.length) await db.quickNotes.bulkAdd(payload.data.quickNotes);
      if (payload.data.settings?.length) await db.settings.bulkAdd(payload.data.settings);
      await db.settings.put({ key: 'seeded', value: 'true' });
    }
  );
}
