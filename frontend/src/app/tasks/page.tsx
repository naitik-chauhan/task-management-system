'use client';

import { useEffect, useMemo, useState } from 'react';
import { Plus, Search, LayoutGrid, List as ListIcon } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { TaskModal } from '@/components/tasks/TaskModal';
import { TaskDetailPanel } from '@/components/tasks/TaskDetailPanel';
import { PriorityBadge, Avatar, LabelPill, formatDate } from '@/components/tasks/shared';
import { Button } from '@/components/ui/Button';
import { api } from '@/lib/api';
import { Task, TaskStatus } from '@/types';

const COLUMNS: TaskStatus[] = ['Backlog', 'To Do', 'Doing', 'Completed', 'On Hold'];

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'board' | 'list'>('board');
  const [search, setSearch] = useState('');
  const [creating, setCreating] = useState(false);
  const [viewingTask, setViewingTask] = useState<Task | null>(null);
  const [modalStatus, setModalStatus] = useState<TaskStatus>('To Do');

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.getTasks();
      setTasks(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(
    () =>
      tasks.filter((t) =>
        t.title.toLowerCase().includes(search.toLowerCase()),
      ),
    [tasks, search],
  );

  const grouped = useMemo(() => {
    const map: Record<TaskStatus, Task[]> = {
      Backlog: [],
      'To Do': [],
      Doing: [],
      Completed: [],
      'On Hold': [],
    };
    filtered.forEach((t) => map[t.status]?.push(t));
    return map;
  }, [filtered]);

  const handleCreate = async (data: Partial<Task>) => {
    const created = await api.createTask(data);
    setTasks((prev) => [created, ...prev]);
  };

  const handleUpdate = async (data: Partial<Task>) => {
    if (!viewingTask) return;
    const updated = await api.updateTask(viewingTask.id, data);
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    setViewingTask(updated);
  };

  const handleDelete = async () => {
    if (!viewingTask) return;
    await api.deleteTask(viewingTask.id);
    setTasks((prev) => prev.filter((t) => t.id !== viewingTask.id));
    setViewingTask(null);
  };

  return (
    <AppShell>
      <div className="p-4 md:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-lg font-semibold text-base-text">Tasks</h1>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-md border border-base-border bg-base-card px-2.5 py-1.5">
              <Search size={14} className="text-base-muted" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tasks…"
                className="w-32 bg-transparent text-sm text-base-text outline-none placeholder:text-base-muted sm:w-44"
              />
            </div>
            <div className="flex rounded-md border border-base-border p-0.5">
              <ViewButton
                active={view === 'list'}
                onClick={() => setView('list')}
                icon={ListIcon}
                label="List"
              />
              <ViewButton
                active={view === 'board'}
                onClick={() => setView('board')}
                icon={LayoutGrid}
                label="Board"
              />
            </div>
            <Button
              onClick={() => {
                setCreating(true);
                setModalStatus('To Do');
              }}
            >
              <Plus size={16} /> Add Task
            </Button>
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-base-muted">Loading tasks…</p>
        ) : view === 'board' ? (
          <div className="flex gap-4 overflow-x-auto pb-4">
            {COLUMNS.map((status) => (
              <div key={status} className="w-72 flex-shrink-0">
                <div className="mb-2 flex items-center justify-between px-1">
                  <p className="text-sm font-medium text-base-text">
                    {status}{' '}
                    <span className="text-base-muted">
                      ({grouped[status].length})
                    </span>
                  </p>
                  <button
                    onClick={() => {
                      setCreating(true);
                      setModalStatus(status);
                    }}
                    className="text-base-muted hover:text-base-text"
                  >
                    <Plus size={16} />
                  </button>
                </div>
                <div className="flex flex-col gap-2 rounded-card bg-base-sidebar p-2">
                  {grouped[status].map((task) => (
                    <button
                      key={task.id}
                      onClick={() => setViewingTask(task)}
                      className="rounded-lg border border-base-border bg-base-card p-3 text-left shadow-sm transition-shadow hover:shadow-md"
                    >
                      <p className="mb-2 text-sm font-medium text-base-text">
                        {task.title}
                      </p>
                      <div className="mb-2 flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          <Avatar user={task.assignee} size={20} />
                        </div>
                        {task.dueDate && (
                          <span className="text-xs text-base-muted">
                            {formatDate(task.dueDate)}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {task.labels.map((l) => (
                          <LabelPill key={l} label={l} />
                        ))}
                      </div>
                    </button>
                  ))}
                  {grouped[status].length === 0 && (
                    <p className="px-1 py-2 text-xs text-base-muted">
                      No tasks here yet
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {COLUMNS.map((status) => (
              <div key={status}>
                <p className="mb-2 text-sm font-medium text-base-text">
                  {status}
                </p>
                <div className="overflow-x-auto rounded-card border border-base-border">
                  <table className="w-full min-w-[600px] text-sm">
                    <thead>
                      <tr className="border-b border-base-border bg-base-sidebar text-left text-xs text-base-muted">
                        <th className="px-3 py-2 font-medium">Task</th>
                        <th className="px-3 py-2 font-medium">Priority</th>
                        <th className="px-3 py-2 font-medium">Members</th>
                        <th className="px-3 py-2 font-medium">Due Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {grouped[status].map((task) => (
                        <tr
                          key={task.id}
                          onClick={() => setViewingTask(task)}
                          className="cursor-pointer border-b border-base-border last:border-0 hover:bg-base-sidebar"
                        >
                          <td className="px-3 py-2 text-base-text">
                            {task.title}
                          </td>
                          <td className="px-3 py-2">
                            <PriorityBadge priority={task.priority} />
                          </td>
                          <td className="px-3 py-2">
                            <Avatar user={task.assignee} size={22} />
                          </td>
                          <td className="px-3 py-2 text-base-muted">
                            {formatDate(task.dueDate)}
                          </td>
                        </tr>
                      ))}
                      {grouped[status].length === 0 && (
                        <tr>
                          <td
                            colSpan={4}
                            className="px-3 py-3 text-xs text-base-muted"
                          >
                            No tasks in this column
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {creating && (
        <TaskModal
          task={null}
          defaultStatus={modalStatus}
          onClose={() => setCreating(false)}
          onSave={handleCreate}
        />
      )}

      {viewingTask && (
        <TaskDetailPanel
          task={viewingTask}
          onClose={() => setViewingTask(null)}
          onUpdate={handleUpdate}
          onDelete={handleDelete}
        />
      )}
    </AppShell>
  );
}

function ViewButton({
  active,
  onClick,
  icon: Icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: any;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      className={`flex items-center gap-1 rounded px-2 py-1 text-xs ${
        active
          ? 'bg-accent text-accent-foreground'
          : 'text-base-muted hover:bg-base-sidebar'
      }`}
    >
      <Icon size={14} />
    </button>
  );
}
