'use client';

import { useState, useEffect } from 'react';
import { X, Trash2 } from 'lucide-react';
import { Task, TaskPriority, TaskStatus } from '@/types';
import { Button } from '@/components/ui/Button';

const STATUSES: TaskStatus[] = ['Backlog', 'To Do', 'Doing', 'Completed', 'On Hold'];
const PRIORITIES: TaskPriority[] = [
  'No Priority',
  'Low',
  'Medium',
  'High',
  'Urgent',
];

interface TaskModalProps {
  task?: Task | null;
  defaultStatus?: TaskStatus;
  onClose: () => void;
  onSave: (data: Partial<Task>) => Promise<void>;
  onDelete?: () => Promise<void>;
}

export function TaskModal({
  task,
  defaultStatus,
  onClose,
  onSave,
  onDelete,
}: TaskModalProps) {
  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [status, setStatus] = useState<TaskStatus>(
    task?.status || defaultStatus || 'To Do',
  );
  const [priority, setPriority] = useState<TaskPriority>(
    task?.priority || 'No Priority',
  );
  const [dueDate, setDueDate] = useState(task?.dueDate || '');
  const [labelsInput, setLabelsInput] = useState(
    (task?.labels || []).join(', '),
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    function onEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onEsc);
    return () => document.removeEventListener('keydown', onEsc);
  }, [onClose]);

  const handleSave = async () => {
    if (!title.trim()) return;
    setSaving(true);
    try {
      await onSave({
        title: title.trim(),
        description: description.trim() || undefined,
        status,
        priority,
        dueDate: dueDate || undefined,
        labels: labelsInput
          .split(',')
          .map((l) => l.trim())
          .filter(Boolean),
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-card border border-base-border bg-base-card shadow-xl">
        <div className="flex items-center justify-between border-b border-base-border px-5 py-3">
          <h2 className="text-sm font-semibold text-base-text">
            {task ? 'Edit Task' : 'New Task'}
          </h2>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-base-muted hover:bg-base-sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex max-h-[70vh] flex-col gap-4 overflow-y-auto px-5 py-4">
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Task title"
            className="w-full rounded-md border border-base-border bg-base-background px-3 py-2 text-sm text-base-text outline-none focus-visible:border-accent"
          />

          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add a description…"
            rows={3}
            className="w-full resize-none rounded-md border border-base-border bg-base-background px-3 py-2 text-sm text-base-text outline-none focus-visible:border-accent"
          />

          <div className="grid grid-cols-2 gap-3">
            <Field label="Status">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="w-full rounded-md border border-base-border bg-base-background px-2 py-1.5 text-sm text-base-text"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Priority">
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full rounded-md border border-base-border bg-base-background px-2 py-1.5 text-sm text-base-text"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Due Date">
              <input
                type="date"
                value={dueDate?.slice(0, 10) || ''}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-md border border-base-border bg-base-background px-2 py-1.5 text-sm text-base-text"
              />
            </Field>
            <Field label="Labels">
              <input
                value={labelsInput}
                onChange={(e) => setLabelsInput(e.target.value)}
                placeholder="Design, Research"
                className="w-full rounded-md border border-base-border bg-base-background px-2 py-1.5 text-sm text-base-text"
              />
            </Field>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-base-border px-5 py-3">
          {task && onDelete ? (
            <Button
              variant="ghost"
              onClick={onDelete}
              className="!text-red-600"
            >
              <Trash2 size={14} /> Delete
            </Button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving || !title.trim()}>
              {saving ? 'Saving…' : task ? 'Save changes' : 'Add Task'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-xs font-medium text-base-muted">{label}</span>
      {children}
    </label>
  );
}
