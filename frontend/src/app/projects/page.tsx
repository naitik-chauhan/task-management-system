'use client';

import { useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PriorityBadge, Avatar, formatDate } from '@/components/tasks/shared';
import { Button } from '@/components/ui/Button';
import { api } from '@/lib/api';
import { Project, TaskPriority } from '@/types';

const PRIORITIES: TaskPriority[] = [
  'No Priority',
  'Low',
  'Medium',
  'High',
  'Urgent',
];

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('No Priority');
  const [dueDate, setDueDate] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      setProjects(await api.getProjects());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async () => {
    if (!name.trim()) return;
    setSaving(true);
    try {
      const created = await api.createProject({
        name: name.trim(),
        priority,
        dueDate: dueDate || undefined,
      });
      setProjects((prev) => [created, ...prev]);
      setShowModal(false);
      setName('');
      setPriority('No Priority');
      setDueDate('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell>
      <div className="p-4 md:p-6">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-base-text">Projects</h1>
          <Button onClick={() => setShowModal(true)}>
            <Plus size={16} /> Add Project
          </Button>
        </div>

        {loading ? (
          <p className="text-sm text-base-muted">Loading projects…</p>
        ) : (
          <div className="overflow-x-auto rounded-card border border-base-border">
            <table className="w-full min-w-[600px] text-sm">
              <thead>
                <tr className="border-b border-base-border bg-base-sidebar text-left text-xs text-base-muted">
                  <th className="px-3 py-2 font-medium">Projects</th>
                  <th className="px-3 py-2 font-medium">Priority</th>
                  <th className="px-3 py-2 font-medium">Lead</th>
                  <th className="px-3 py-2 font-medium">Due Date</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((p) => (
                  <tr
                    key={p.id}
                    className="border-b border-base-border last:border-0 hover:bg-base-sidebar"
                  >
                    <td className="px-3 py-2 text-base-text">{p.name}</td>
                    <td className="px-3 py-2">
                      <PriorityBadge priority={p.priority} />
                    </td>
                    <td className="px-3 py-2">
                      <Avatar user={p.lead} size={22} />
                    </td>
                    <td className="px-3 py-2 text-base-muted">
                      {formatDate(p.dueDate)}
                    </td>
                  </tr>
                ))}
                {projects.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-3 py-4 text-xs text-base-muted"
                    >
                      No projects yet. Click &quot;Add Project&quot; to create
                      one.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-card border border-base-border bg-base-card shadow-xl">
            <div className="flex items-center justify-between border-b border-base-border px-5 py-3">
              <h2 className="text-sm font-semibold text-base-text">
                New Project
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="rounded-md p-1 text-base-muted hover:bg-base-sidebar"
              >
                <X size={18} />
              </button>
            </div>
            <div className="flex flex-col gap-3 px-5 py-4">
              <input
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Project name"
                className="w-full rounded-md border border-base-border bg-base-background px-3 py-2 text-sm text-base-text outline-none focus-visible:border-accent"
              />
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
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-md border border-base-border bg-base-background px-2 py-1.5 text-sm text-base-text"
              />
            </div>
            <div className="flex justify-end gap-2 border-t border-base-border px-5 py-3">
              <Button variant="secondary" onClick={() => setShowModal(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreate} disabled={saving || !name.trim()}>
                {saving ? 'Saving…' : 'Add Project'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
