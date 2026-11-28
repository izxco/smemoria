import React, { useEffect, useState } from 'react';
import { Coffee, Flame, Pause, Play, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getSetting, setSetting } from '@/db/database';

type TimerMode = 'focus' | 'short' | 'long';

const MODES: Record<TimerMode, { label: string; seconds: number; color: string }> = {
  focus: { label: 'Studio 25m', seconds: 25 * 60, color: '#006dff' },
  short: { label: 'Pausa 5m', seconds: 5 * 60, color: '#fdbd21' },
  long: { label: 'Relax 15m', seconds: 15 * 60, color: '#ee4239' },
};

function playChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.18);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.45);
  } catch {
    // AudioContext non disponibile
  }
}

export const PomodoroWidget: React.FC = () => {
  const [mode, setMode] = useState<TimerMode>('focus');
  const [secondsLeft, setSecondsLeft] = useState(MODES.focus.seconds);
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState(0);

  useEffect(() => {
    getSetting('pomodoroCompleted', '0').then((v) => setCompleted(Number(v) || 0));
  }, []);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          playChime();
          if (mode === 'focus') {
            setCompleted((c) => {
              const next = c + 1;
              setSetting('pomodoroCompleted', String(next));
              return next;
            });
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, mode]);

  const switchMode = (next: TimerMode) => {
    setRunning(false);
    setMode(next);
    setSecondsLeft(MODES[next].seconds);
  };

  const total = MODES[mode].seconds;
  const progress = 1 - secondsLeft / total;
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <div className="rounded-2xl border border-[var(--smemo-border)] bg-[var(--smemo-surface-elevated)] p-5 shadow-2xs">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {mode === 'focus' ? (
            <Flame className="h-5 w-5 text-[#ee4239]" />
          ) : (
            <Coffee className="h-5 w-5 text-[#fdbd21]" />
          )}
          <h3 className="text-base font-bold">Timer Pomodoro</h3>
        </div>
        <span className="rounded-full bg-[#006dff]/10 px-2.5 py-0.5 text-xs font-bold text-[#006dff]">
          🍅 {completed} completati
        </span>
      </div>

      {/* Mode tabs */}
      <div className="mt-3 grid grid-cols-3 gap-1.5 rounded-xl bg-[var(--smemo-surface)] p-1">
        {(Object.keys(MODES) as TimerMode[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => switchMode(m)}
            className={cn(
              'rounded-lg py-1.5 text-xs font-bold transition',
              mode === m
                ? 'bg-[#006dff] text-white shadow-xs'
                : 'text-[var(--smemo-text-muted)] hover:text-[var(--smemo-text)]'
            )}
          >
            {MODES[m].label}
          </button>
        ))}
      </div>

      {/* Ring Timer */}
      <div className="my-5 flex flex-col items-center">
        <div className="relative flex h-36 w-36 items-center justify-center">
          <svg className="h-full w-full -rotate-90" viewBox="0 0 132 132">
            <circle
              cx="66"
              cy="66"
              r={radius}
              fill="none"
              stroke="var(--smemo-border)"
              strokeWidth="10"
            />
            <circle
              cx="66"
              cy="66"
              r={radius}
              fill="none"
              stroke={MODES[mode].color}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-500"
            />
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className="font-display text-3xl tracking-tight">
              {mins}:{secs}
            </span>
            <span className="text-[11px] font-semibold uppercase text-[var(--smemo-text-muted)]">
              {running ? 'In corso' : 'Pronto'}
            </span>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#006dff] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#0054cc]"
          >
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {running ? 'Pausa' : 'Inizia'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setSecondsLeft(MODES[mode].seconds);
            }}
            className="rounded-xl border border-[var(--smemo-border)] p-2.5 text-[var(--smemo-text-muted)] transition hover:border-[#006dff] hover:text-[#006dff]"
            title="Reset timer"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
