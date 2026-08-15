'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CalendarProps {
  value: string | null;
  onSelect: (date: string) => void;
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function Calendar({ value, onSelect }: CalendarProps) {
  const initial = value ? new Date(value) : new Date();
  const [viewYear, setViewYear] = useState(initial.getFullYear());
  const [viewMonth, setViewMonth] = useState(initial.getMonth());

  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

  const cells: { day: number; inMonth: boolean; date: Date }[] = [];
  for (let i = firstDay - 1; i >= 0; i--) {
    cells.push({
      day: daysInPrevMonth - i,
      inMonth: false,
      date: new Date(viewYear, viewMonth - 1, daysInPrevMonth - i),
    });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d, inMonth: true, date: new Date(viewYear, viewMonth, d) });
  }
  while (cells.length % 7 !== 0) {
    const next = cells.length - (firstDay + daysInMonth) + 1;
    cells.push({
      day: next,
      inMonth: false,
      date: new Date(viewYear, viewMonth + 1, next),
    });
  }

  const selected = value ? new Date(value) : null;
  const isSameDay = (a: Date, b: Date | null) =>
    !!b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  const goPrev = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };
  const goNext = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <div className="w-64 rounded-lg border border-base-border bg-base-card p-3 shadow-lg">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-medium text-base-text">
          {MONTHS[viewMonth]} {viewYear}
        </span>
        <div className="flex gap-1">
          <button
            onClick={goPrev}
            className="rounded p-1 text-base-muted hover:bg-base-sidebar"
          >
            <ChevronLeft size={14} />
          </button>
          <button
            onClick={goNext}
            className="rounded p-1 text-base-muted hover:bg-base-sidebar"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      <div className="mb-1 grid grid-cols-7 text-center text-[11px] text-base-muted">
        {WEEKDAYS.map((w) => (
          <span key={w}>{w}</span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-y-1 text-center text-xs">
        {cells.map((c, i) => {
          const isToday = isSameDay(c.date, new Date());
          const isSelected = isSameDay(c.date, selected);
          return (
            <button
              key={i}
              onClick={() =>
                onSelect(
                  `${c.date.getFullYear()}-${String(c.date.getMonth() + 1).padStart(2, '0')}-${String(c.date.getDate()).padStart(2, '0')}`,
                )
              }
              className={`mx-auto flex h-7 w-7 items-center justify-center rounded-full ${
                !c.inMonth ? 'text-base-muted/50' : 'text-base-text'
              } ${
                isSelected
                  ? 'bg-base-text text-base-background font-medium'
                  : isToday
                    ? 'border border-accent'
                    : 'hover:bg-base-sidebar'
              }`}
            >
              {c.day}
            </button>
          );
        })}
      </div>
    </div>
  );
}
