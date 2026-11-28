import React, { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Temporal } from 'temporal-polyfill';
import { ScheduleXCalendar, useCalendarApp } from '@schedule-x/react';
import {
  createViewDay,
  createViewList,
  createViewMonthGrid,
  createViewWeek,
  type CalendarEventExternal,
} from '@schedule-x/calendar';
import '@schedule-x/theme-default/dist/index.css';
import { CalendarPlus, MapPin, Trash2, X } from 'lucide-react';
import { db } from '@/db/database';
import type { CalendarCategory, CalendarEventItem } from '@/db/types';
import { uid } from '@/lib/utils';

const TIMEZONE = 'Europe/Rome';

function toZonedDateTime(dateTimeStr: string): Temporal.ZonedDateTime {
  const [datePart, timePart = '09:00'] = dateTimeStr.trim().split(' ');
  const [year, month, day] = datePart.split('-').map(Number);
  const [hour, minute] = timePart.split(':').map(Number);
  return Temporal.ZonedDateTime.from({
    year: year || new Date().getFullYear(),
    month: month || 1,
    day: day || 1,
    hour: Number.isNaN(hour) ? 9 : hour,
    minute: Number.isNaN(minute) ? 0 : minute,
    timeZone: TIMEZONE,
  });
}

function mapToScheduleX(items: CalendarEventItem[]): CalendarEventExternal[] {
  return items.map((ev) => ({
    id: ev.id,
    title: ev.title,
    start: toZonedDateTime(ev.start),
    end: toZonedDateTime(ev.end),
    calendarId: ev.category,
    location: ev.location,
    description: ev.description,
  }));
}

const CATEGORY_LABELS: Record<CalendarCategory, { label: string; color: string }> = {
  lezione: { label: 'Lezione', color: '#006dff' },
  appello: { label: 'Appello Esame', color: '#ee4239' },
  studio: { label: 'Sessione Studio', color: '#fdbd21' },
  scadenza: { label: 'Scadenza', color: '#b91c1c' },
};

export const CalendarModule: React.FC<{ isDark: boolean }> = ({ isDark }) => {
  const events = useLiveQuery(() => db.calendarEvents.orderBy('start').toArray(), []) ?? [];
  const [showModal, setShowModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEventItem | null>(null);

  const todayIso = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({
    title: '',
    date: todayIso,
    startTime: '10:00',
    endTime: '12:00',
    category: 'lezione' as CalendarCategory,
    location: '',
    description: '',
  });

  const eventsMap = useMemo(() => new Map(events.map((e) => [e.id, e])), [events]);

  const calendar = useCalendarApp({
    locale: 'it-IT',
    timezone: TIMEZONE,
    isDark,
    views: [createViewWeek(), createViewMonthGrid(), createViewDay(), createViewList()],
    defaultView: 'week',
    events: [],
    calendars: {
      lezione: {
        colorName: 'lezione',
        lightColors: { main: '#006dff', container: '#dbeafe', onContainer: '#003580' },
        darkColors: { main: '#60a5fa', container: '#1e3a8a', onContainer: '#eff6ff' },
      },
      appello: {
        colorName: 'appello',
        lightColors: { main: '#ee4239', container: '#fee2e2', onContainer: '#7f1d1d' },
        darkColors: { main: '#f87171', container: '#7f1d1d', onContainer: '#fef2f2' },
      },
      studio: {
        colorName: 'studio',
        lightColors: { main: '#d97706', container: '#fef08a', onContainer: '#713f12' },
        darkColors: { main: '#fdbd21', container: '#78350f', onContainer: '#fefce8' },
      },
      scadenza: {
        colorName: 'scadenza',
        lightColors: { main: '#b91c1c', container: '#fecaca', onContainer: '#7f1d1d' },
        darkColors: { main: '#ef4444', container: '#7f1d1d', onContainer: '#fef2f2' },
      },
    },
    callbacks: {
      onEventClick(calEv) {
        const found = eventsMap.get(String(calEv.id));
        if (found) setSelectedEvent(found);
      },
    },
  });

  useEffect(() => {
    if (!calendar) return;
    calendar.events.set(mapToScheduleX(events));
  }, [calendar, events]);

  useEffect(() => {
    if (!calendar) return;
    calendar.setTheme(isDark ? 'dark' : 'light');
  }, [calendar, isDark]);

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    await db.calendarEvents.add({
      id: uid('evt'),
      title: form.title.trim(),
      start: `${form.date} ${form.startTime}`,
      end: `${form.date} ${form.endTime}`,
      category: form.category,
      location: form.location.trim(),
      description: form.description.trim(),
    });
    setForm({
      title: '',
      date: todayIso,
      startTime: '10:00',
      endTime: '12:00',
      category: 'lezione',
      location: '',
      description: '',
    });
    setShowModal(false);
  };

  const handleDelete = async (id: string) => {
    await db.calendarEvents.delete(id);
    setSelectedEvent(null);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl uppercase text-[#006dff]">
            TI MANCA IL TEMPO? TE LO CREIAMO NOI
          </h1>
          <p className="text-sm text-[var(--smemo-text-muted)]">
            Orario lezioni, sessioni di studio e appelli d’esame (powered by{' '}
            <strong>Schedule-X</strong>).
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#006dff] px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#0054cc]"
        >
          <CalendarPlus className="h-4 w-4" />
          Nuovo Evento
        </button>
      </div>

      {/* Legenda categorie */}
      <div className="flex flex-wrap items-center gap-2">
        {(Object.keys(CATEGORY_LABELS) as CalendarCategory[]).map((cat) => (
          <span
            key={cat}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--smemo-border)] bg-[var(--smemo-surface-elevated)] px-3 py-1 text-xs font-bold"
          >
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: CATEGORY_LABELS[cat].color }}
            />
            {CATEGORY_LABELS[cat].label}
          </span>
        ))}
      </div>

      {/* Schedule-X Calendar */}
      <div className="rounded-2xl border border-[var(--smemo-border)] bg-[var(--smemo-surface-elevated)] p-3 shadow-2xs">
        <ScheduleXCalendar calendarApp={calendar} />
      </div>

      {/* Lista rapida eventi cliccabili */}
      <div className="rounded-2xl border border-[var(--smemo-border)] bg-[var(--smemo-surface-elevated)] p-4">
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-[var(--smemo-text-muted)]">
          Tutti gli impegni salvati ({events.length})
        </h2>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((ev) => (
            <div
              key={ev.id}
              onClick={() => setSelectedEvent(ev)}
              className="flex cursor-pointer items-start justify-between gap-2 rounded-xl border border-[var(--smemo-border)] bg-[var(--smemo-bg)] p-3 transition hover:border-[#006dff]"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: CATEGORY_LABELS[ev.category].color }}
                  />
                  <span className="truncate text-sm font-bold">{ev.title}</span>
                </div>
                <div className="mt-1 text-xs text-[var(--smemo-text-muted)]">
                  {ev.start} → {ev.end.split(' ')[1]}
                </div>
                {ev.location && (
                  <div className="mt-0.5 flex items-center gap-1 text-[11px] text-[var(--smemo-text-muted)]">
                    <MapPin className="h-3 w-3" />
                    {ev.location}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(ev.id);
                }}
                className="rounded p-1 text-[var(--smemo-text-muted)] hover:bg-[#ee4239]/10 hover:text-[#ee4239]"
                title="Elimina evento"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Modale Dettaglio Evento */}
      {selectedEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
          onClick={() => setSelectedEvent(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-3 rounded-2xl border border-[var(--smemo-border)] bg-[var(--smemo-surface-elevated)] p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span
                  className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white"
                  style={{ backgroundColor: CATEGORY_LABELS[selectedEvent.category].color }}
                >
                  {CATEGORY_LABELS[selectedEvent.category].label}
                </span>
                <h3 className="mt-2 text-lg font-extrabold">{selectedEvent.title}</h3>
              </div>
              <button type="button" onClick={() => setSelectedEvent(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-sm font-semibold text-[#006dff]">
              {selectedEvent.start} — {selectedEvent.end}
            </p>
            {selectedEvent.location && (
              <p className="flex items-center gap-1.5 text-sm text-[var(--smemo-text-muted)]">
                <MapPin className="h-4 w-4" />
                {selectedEvent.location}
              </p>
            )}
            {selectedEvent.description && (
              <p className="rounded-xl bg-[var(--smemo-surface)] p-3 text-sm">
                {selectedEvent.description}
              </p>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleDelete(selectedEvent.id)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#ee4239] px-3.5 py-2 text-xs font-bold text-white hover:bg-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Elimina
              </button>
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                className="rounded-xl border border-[var(--smemo-border)] px-3.5 py-2 text-xs font-bold"
              >
                Chiudi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modale Nuovo Evento */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
          onClick={() => setShowModal(false)}
        >
          <form
            onSubmit={handleAddEvent}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-2xl border border-[var(--smemo-border)] bg-[var(--smemo-surface-elevated)] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg uppercase text-[#006dff]">Nuovo Evento</h3>
              <button type="button" onClick={() => setShowModal(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <input
                required
                placeholder="Titolo (es. Appello Basi di Dati)"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full rounded-xl border border-[var(--smemo-border)] bg-[var(--smemo-bg)] px-3.5 py-2 outline-none focus:border-[#006dff]"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="date"
                  required
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="rounded-xl border border-[var(--smemo-border)] bg-[var(--smemo-bg)] px-3 py-2"
                />
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value as CalendarCategory })
                  }
                  className="rounded-xl border border-[var(--smemo-border)] bg-[var(--smemo-bg)] px-3 py-2"
                >
                  <option value="lezione">Lezione</option>
                  <option value="appello">Appello Esame</option>
                  <option value="studio">Sessione Studio</option>
                  <option value="scadenza">Scadenza</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1 text-xs font-bold">
                  <span>Inizio</span>
                  <input
                    type="time"
                    value={form.startTime}
                    onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                    className="w-full rounded-xl border border-[var(--smemo-border)] bg-[var(--smemo-bg)] px-3 py-2 text-sm"
                  />
                </label>
                <label className="space-y-1 text-xs font-bold">
                  <span>Fine</span>
                  <input
                    type="time"
                    value={form.endTime}
                    onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                    className="w-full rounded-xl border border-[var(--smemo-border)] bg-[var(--smemo-bg)] px-3 py-2 text-sm"
                  />
                </label>
              </div>
              <input
                placeholder="Aula / Luogo (es. Aula C3 o Zoom)"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full rounded-xl border border-[var(--smemo-border)] bg-[var(--smemo-bg)] px-3.5 py-2"
              />
              <textarea
                rows={2}
                placeholder="Note aggiuntive..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-xl border border-[var(--smemo-border)] bg-[var(--smemo-bg)] px-3.5 py-2"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-xl border border-[var(--smemo-border)] px-4 py-2 text-xs font-bold"
              >
                Annulla
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#006dff] px-4 py-2 text-xs font-bold text-white hover:bg-[#0054cc]"
              >
                Salva in Agenda
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
