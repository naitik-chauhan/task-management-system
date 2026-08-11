'use client';

import { useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/tasks/shared';
import { useAuth } from '@/hooks/useAuth';
import { api } from '@/lib/api';

export default function SettingsPage() {
  const { user, logout, refreshUser } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [title, setTitle] = useState(user?.title || '');
  const [username, setUsername] = useState(user?.username || '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  if (!user) return null;

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    try {
      await api.updateMe({ fullName, title, username });
      await refreshUser();
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-2xl p-4 md:p-6">
        <h1 className="mb-6 text-lg font-semibold text-base-text">Profile</h1>

        <div className="flex flex-col gap-5 rounded-card border border-base-border bg-base-card p-5">
          <Row label="Profile picture">
            <Avatar user={user} size={40} />
          </Row>

          <Row label="Email">
            <span className="text-sm text-base-muted">
              {user.email || 'Not set (guest account)'}
            </span>
          </Row>

          <Row label="Full name">
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-48 rounded-md border border-base-border bg-base-background px-3 py-1.5 text-sm text-base-text outline-none focus-visible:border-accent"
            />
          </Row>

          <Row label="Title" hint="Your job title or role">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Designer"
              className="w-48 rounded-md border border-base-border bg-base-background px-3 py-1.5 text-sm text-base-text outline-none focus-visible:border-accent"
            />
          </Row>

          <Row label="Username" hint="One word, like a nickname or first name">
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-48 rounded-md border border-base-border bg-base-background px-3 py-1.5 text-sm text-base-text outline-none focus-visible:border-accent"
            />
          </Row>

          <div className="flex items-center justify-end gap-2 pt-2">
            {saved && (
              <span className="text-xs text-green-600">Saved</span>
            )}
            <Button onClick={handleSave} disabled={saving}>
              {saving ? 'Saving…' : 'Save changes'}
            </Button>
          </div>
        </div>

        <div className="mt-6 rounded-card border border-base-border bg-base-card p-5">
          <p className="mb-1 text-sm font-medium text-base-text">
            Workspace access
          </p>
          <div className="mt-3 flex items-center justify-between">
            <p className="text-sm text-base-muted">
              Remove yourself from the workspace
            </p>
            <Button variant="danger" onClick={logout}>
              Leave Workspace
            </Button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function Row({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-base-text">{label}</p>
        {hint && <p className="text-xs text-base-muted">{hint}</p>}
      </div>
      {children}
    </div>
  );
}
