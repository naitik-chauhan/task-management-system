'use client';

import { useEffect, useState } from 'react';
import { X, Plus, Trash2, Flag, Calendar as CalendarIcon, Send } from 'lucide-react';
import { Task, TaskStatus, TaskPriority, Subtask, Comment } from '@/types';
import { api } from '@/lib/api';
import { Dropdown } from '@/components/ui/Dropdown';
import { Calendar } from '@/components/ui/Calendar';
import { Avatar, formatDate } from '@/components/tasks/shared';
import { useAuth } from '@/hooks/useAuth';

const STATUSES: { value: TaskStatus; color: string }[] = [
  { value: 'Backlog', color: '#F59E0B' },
  { value: 'To Do', color: '#6B7280' },
  { value: 'Doing', color: '#3B82F6' },
  { value: 'Completed', color: '#10B981' },
  { value: 'On Hold', color: '#EF4444' },
];

const PRIORITIES: { value: TaskPriority; color: string }[] = [
  { value: 'No Priority', color: '#9CA3AF' },
  { value: 'Low', color: '#6B7280' },
  { value: 'Medium', color: '#D97706' },
  { value: 'High', color: '#EA580C' },
  { value: 'Urgent', color: '#DC2626' },
];

interface TaskDetailPanelProps {
  task: Task;
  onClose: () => void;
  onUpdate: (data: Partial<Task>) => Promise<void>;
  onDelete: () => Promise<void>;
}

export function TaskDetailPanel({
  task,
  onClose,
  onUpdate,
  onDelete,
}: TaskDetailPanelProps) {
  const { user } = useAuth();
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || '');
  const [labels, setLabels] = useState<string[]>(task.labels || []);
  const [labelInput, setLabelInput] = useState('');

  const [subtasks, setSubtasks] = useState<Subtask[]>([]);
  const [newSubtask, setNewSubtask] = useState('');
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loadingExtras, setLoadingExtras] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoadingExtras(true);
      const [st, cm] = await Promise.all([
        api.getSubtasks(task.id),
        api.getComments(task.id),
      ]);
      if (!cancelled) {
        setSubtasks(st);
        setComments(cm);
        setLoadingExtras(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [task.id]);

  useEffect(() => {
    function onEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onEsc);
    return () => document.removeEventListener('keydown', onEsc);
  }, [onClose]);

  const patch = (data: Partial<Task>) => onUpdate(data);

  const handleTitleBlur = () => {
    if (title.trim() && title !== task.title) patch({ title: title.trim() });
  };
  const handleDescBlur = () => {
    if (description !== (task.description || '')) patch({ description });
  };

  const addLabel = () => {
    const val = labelInput.trim();
    if (!val || labels.includes(val)) return;
    const next = [...labels, val];
    setLabels(next);
    setLabelInput('');
    patch({ labels: next });
  };
  const removeLabel = (l: string) => {
    const next = labels.filter((x) => x !== l);
    setLabels(next);
    patch({ labels: next });
  };

  const addSubtask = async () => {
    if (!newSubtask.trim()) return;
    const created = await api.createSubtask(task.id, {
      title: newSubtask.trim(),
    });
    setSubtasks((prev) => [...prev, created]);
    setNewSubtask('');
  };
  const removeSubtask = async (id: string) => {
    await api.deleteSubtask(id);
    setSubtasks((prev) => prev.filter((s) => s.id !== id));
  };

  const postComment = async () => {
    if (!newComment.trim()) return;
    const created = await api.createComment(task.id, newComment.trim());
    setComments((prev) => [...prev, created]);
    setNewComment('');
  };

  const statusMeta = STATUSES.find((s) => s.value === task.status);
  const priorityMeta = PRIORITIES.find((p) => p.value === task.priority);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-2 sm:p-4">
      <div className="flex h-full max-h-[900px] w-full max-w-5xl overflow-hidden rounded-card border border-base-border bg-base-card shadow-xl">
        {/* Main column */}
        <div className="flex min-w-0 flex-1 flex-col overflow-y-auto border-r border-base-border">
          <div className="flex items-start justify-between gap-3 px-6 pt-6">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={handleTitleBlur}
              className="w-full bg-transparent text-xl font-semibold text-base-text outline-none"
              placeholder="Task title"
            />
            <button
              onClick={onClose}
              className="mt-1 flex-shrink-0 rounded-md p-1 text-base-muted hover:bg-base-sidebar"
            >
              <X size={18} />
            </button>
          </div>

          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onBlur={handleDescBlur}
            placeholder="Add a description…"
            rows={2}
            className="mx-6 mt-1 resize-none bg-transparent text-sm text-base-muted outline-none"
          />

          <div className="mx-6 mt-3 flex flex-wrap items-center gap-4 border-b border-base-border pb-4 text-sm">
            <div className="flex items-center gap-1.5 text-base-muted">
              <span className="font-medium text-base-text">Properties</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Avatar user={task.assignee} size={20} />
              <span className="text-base-muted">
                {task.assignee?.title || task.assignee?.fullName || 'Unassigned'}
              </span>
            </div>
            <div className="flex items-center gap-1 text-base-muted">
              <CalendarIcon size={13} />
              {formatDate(task.dueDate)}
            </div>
          </div>

          <div className="mx-6 mt-4">
            <p className="mb-2 text-sm font-medium text-base-text">Labels</p>
            <div className="flex flex-wrap items-center gap-1.5">
              {labels.map((l) => (
                <span
                  key={l}
                  className="group flex items-center gap-1 rounded-full border border-base-border px-2 py-0.5 text-xs text-base-muted"
                >
                  {l}
                  <button
                    onClick={() => removeLabel(l)}
                    className="hidden group-hover:inline"
                  >
                    <X size={10} />
                  </button>
                </span>
              ))}
              <input
                value={labelInput}
                onChange={(e) => setLabelInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addLabel()}
                onBlur={addLabel}
                placeholder="+ Add label"
                className="w-24 bg-transparent text-xs text-base-muted outline-none"
              />
            </div>
          </div>

          {/* Subtasks */}
          <div className="mx-6 mt-6">
            <p className="mb-2 text-sm font-medium text-base-text">
              Subtasks {subtasks.length > 0 && `(${subtasks.length})`}
            </p>
            <div className="overflow-hidden rounded-lg border border-base-border">
              {subtasks.length > 0 && (
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-base-border bg-base-sidebar text-left text-base-muted">
                      <th className="px-3 py-1.5 font-medium">Task</th>
                      <th className="px-3 py-1.5 font-medium">Priority</th>
                      <th className="px-3 py-1.5 font-medium">Due Date</th>
                      <th className="w-8 px-3 py-1.5" />
                    </tr>
                  </thead>
                  <tbody>
                    {subtasks.map((s) => (
                      <tr key={s.id} className="border-b border-base-border last:border-0">
                        <td className="px-3 py-2 text-base-text">{s.title}</td>
                        <td className="px-3 py-2 text-base-muted">{s.priority}</td>
                        <td className="px-3 py-2 text-base-muted">
                          {formatDate(s.dueDate)}
                        </td>
                        <td className="px-3 py-2 text-right">
                          <button
                            onClick={() => removeSubtask(s.id)}
                            className="text-base-muted hover:text-red-600"
                          >
                            <Trash2 size={12} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              <div className="flex items-center gap-2 px-3 py-2">
                <Plus size={13} className="text-base-muted" />
                <input
                  value={newSubtask}
                  onChange={(e) => setNewSubtask(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addSubtask()}
                  placeholder="Add Subtasks"
                  className="flex-1 bg-transparent text-xs text-base-text outline-none placeholder:text-base-muted"
                />
              </div>
            </div>
          </div>

          {/* Comments */}
          <div className="mx-6 my-6 flex-1">
            <p className="mb-2 text-sm font-medium text-base-text">
              Updates {comments.length > 0 && `(${comments.length})`}
            </p>
            <div className="flex flex-col gap-3">
              {loadingExtras ? (
                <p className="text-xs text-base-muted">Loading…</p>
              ) : (
                comments.map((c) => (
                  <div key={c.id} className="flex gap-2">
                    <Avatar user={c.author} size={24} />
                    <div className="flex-1 rounded-lg bg-base-sidebar px-3 py-2">
                      <div className="mb-0.5 flex items-center gap-2">
                        <span className="text-xs font-medium text-base-text">
                          {c.author?.fullName || 'Someone'}
                        </span>
                        <span className="text-[11px] text-base-muted">
                          {new Date(c.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-sm text-base-text">{c.content}</p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="mt-3 flex items-center gap-2">
              <Avatar user={user} size={24} />
              <div className="flex flex-1 items-center gap-2 rounded-full border border-base-border px-3 py-1.5">
                <input
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && postComment()}
                  placeholder="Add a comment…"
                  className="flex-1 bg-transparent text-sm text-base-text outline-none"
                />
                <button onClick={postComment} disabled={!newComment.trim()}>
                  <Send size={14} className="text-accent" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Details sidebar */}
        <div className="hidden w-64 flex-shrink-0 flex-col gap-4 overflow-y-auto p-5 sm:flex">
          <p className="text-sm font-medium text-base-text">Details</p>

          <DetailRow label="Status">
            <Dropdown
              trigger={
                <span className="flex items-center gap-1.5 text-sm text-base-text">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: statusMeta?.color }}
                  />
                  {task.status}
                </span>
              }
            >
              {(close) => (
                <Menu>
                  {STATUSES.map((s) => (
                    <MenuItem
                      key={s.value}
                      onClick={() => {
                        patch({ status: s.value });
                        close();
                      }}
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: s.color }}
                      />
                      {s.value}
                    </MenuItem>
                  ))}
                </Menu>
              )}
            </Dropdown>
          </DetailRow>

          <DetailRow label="Priority">
            <Dropdown
              trigger={
                <span
                  className="flex items-center gap-1.5 text-sm"
                  style={{ color: priorityMeta?.color }}
                >
                  <Flag size={12} />
                  {task.priority}
                </span>
              }
            >
              {(close) => (
                <Menu>
                  {PRIORITIES.map((p) => (
                    <MenuItem
                      key={p.value}
                      onClick={() => {
                        patch({ priority: p.value });
                        close();
                      }}
                    >
                      <Flag size={12} style={{ color: p.color }} />
                      {p.value}
                    </MenuItem>
                  ))}
                </Menu>
              )}
            </Dropdown>
          </DetailRow>

          <DetailRow label="Members">
            <Avatar user={task.assignee} size={22} />
          </DetailRow>

          <DetailRow label="Due Date">
            <Dropdown
              trigger={
                <span className="text-sm text-base-text hover:underline">
                  {formatDate(task.dueDate)}
                </span>
              }
              align="right"
            >
              {(close) => (
                <Calendar
                  value={task.dueDate}
                  onSelect={(date) => {
                    patch({ dueDate: date });
                    close();
                  }}
                />
              )}
            </Dropdown>
          </DetailRow>

          <DetailRow label="Labels">
            <span className="text-sm text-base-muted">
              {labels.length || 0} label{labels.length === 1 ? '' : 's'}
            </span>
          </DetailRow>

          <DetailRow label="Reporter">
            <div className="flex items-center gap-1.5">
              <Avatar user={user} size={20} />
              <span className="text-sm text-base-text">{user?.fullName}</span>
            </div>
          </DetailRow>

          <button
            onClick={onDelete}
            className="mt-auto flex items-center justify-center gap-1.5 rounded-md border border-red-200 py-1.5 text-xs text-red-600 hover:bg-red-50"
          >
            <Trash2 size={12} /> Delete task
          </button>
        </div>
      </div>
    </div>
  );
}

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2 border-b border-base-border pb-3 text-sm">
      <span className="text-base-muted">{label}</span>
      {children}
    </div>
  );
}

function Menu({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-40 rounded-lg border border-base-border bg-base-card p-1 shadow-lg">
      {children}
    </div>
  );
}

function MenuItem({
  children,
  onClick,
}: {
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs text-base-text hover:bg-base-sidebar"
    >
      {children}
    </button>
  );
}
