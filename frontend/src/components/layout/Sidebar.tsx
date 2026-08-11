'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutGrid, FolderKanban, ChevronsUpDown, Sun, Moon } from 'lucide-react';
import clsx from 'clsx';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { ColorMode } from '@/types';

const COLOR_OPTIONS: { value: ColorMode; label: string; hex: string }[] = [
  { value: 'amber', label: 'Amber', hex: '#D97706' },
  { value: 'blue', label: 'Blue', hex: '#4F46E5' },
  { value: 'pink', label: 'Pink', hex: '#DB2777' },
  { value: 'rose', label: 'Rose', hex: '#E11D48' },
  { value: 'emerald', label: 'Emerald', hex: '#059669' },
  { value: 'black', label: 'Black', hex: '#18181B' },
];

const NAV_ITEMS = [
  { href: '/tasks', label: 'Tasks', icon: LayoutGrid },
  { href: '/projects', label: 'Projects', icon: FolderKanban },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { theme, setTheme, colorMode, setColorMode } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [submenu, setSubmenu] = useState<'theme' | 'color' | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
        setSubmenu(null);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <aside className="flex h-full w-64 flex-shrink-0 flex-col border-r border-base-border bg-base-sidebar">
      <div className="flex items-center gap-2 border-b border-base-border px-4 py-4">
        <div
          className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold text-white"
          style={{ backgroundColor: user?.avatarColor || '#4F46E5' }}
        >
          {(user?.fullName || 'G').charAt(0).toUpperCase()}
        </div>
        <span className="text-sm font-medium text-base-text">
          {user?.fullName || 'Guest'}
        </span>
        <ChevronsUpDown size={14} className="ml-auto text-base-muted" />
      </div>

      <nav className="flex-1 px-3 py-4">
        <p className="mb-2 px-2 text-xs font-medium uppercase tracking-wide text-base-muted">
          Workspace
        </p>
        <ul className="flex flex-col gap-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={clsx(
                    'flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors',
                    active
                      ? 'bg-accent/10 font-medium text-accent'
                      : 'text-base-text hover:bg-base-border/40',
                  )}
                >
                  <Icon size={16} />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="relative border-t border-base-border p-3" ref={menuRef}>
        <button
          onClick={() => {
            setMenuOpen((o) => !o);
            setSubmenu(null);
          }}
          className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-base-border/40"
        >
          <div
            className="flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-semibold text-white"
            style={{ backgroundColor: user?.avatarColor || '#4F46E5' }}
          >
            {(user?.fullName || 'G').charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm text-base-text">
              {user?.fullName}
            </p>
            <p className="truncate text-xs text-base-muted">
              {user?.email || 'Guest account'}
            </p>
          </div>
        </button>

        {menuOpen && (
          <div className="absolute bottom-full left-3 mb-1 w-56 rounded-lg border border-base-border bg-base-card p-1 shadow-lg">
            {submenu === null && (
              <>
                <MenuButton onClick={() => setSubmenu('theme')}>
                  Change Theme
                  <span className="ml-auto text-xs text-base-muted">▸</span>
                </MenuButton>
                <MenuButton onClick={() => setSubmenu('color')}>
                  Color Mode
                  <span
                    className="ml-auto h-3 w-3 rounded-full"
                    style={{ backgroundColor: `var(--color-accent)` }}
                  />
                </MenuButton>
                <Link href="/settings" onClick={() => setMenuOpen(false)}>
                  <MenuButton as="div">Settings</MenuButton>
                </Link>
                <div className="my-1 h-px bg-base-border" />
                <MenuButton onClick={logout}>Log out</MenuButton>
              </>
            )}

            {submenu === 'theme' && (
              <>
                <MenuButton onClick={() => setSubmenu(null)}>
                  ◂ Back
                </MenuButton>
                <MenuButton onClick={() => setTheme('light')}>
                  <Sun size={14} /> Light
                  {theme === 'light' && <Check />}
                </MenuButton>
                <MenuButton onClick={() => setTheme('dark')}>
                  <Moon size={14} /> Dark
                  {theme === 'dark' && <Check />}
                </MenuButton>
              </>
            )}

            {submenu === 'color' && (
              <>
                <MenuButton onClick={() => setSubmenu(null)}>
                  ◂ Back
                </MenuButton>
                {COLOR_OPTIONS.map((c) => (
                  <MenuButton
                    key={c.value}
                    onClick={() => setColorMode(c.value)}
                  >
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: c.hex }}
                    />
                    {c.label}
                    {colorMode === c.value && <Check />}
                  </MenuButton>
                ))}
              </>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}

function MenuButton({
  children,
  onClick,
  as = 'button',
}: {
  children: React.ReactNode;
  onClick?: () => void;
  as?: 'button' | 'div';
}) {
  const Comp: any = as;
  return (
    <Comp
      onClick={onClick}
      className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm text-base-text hover:bg-base-sidebar cursor-pointer"
    >
      {children}
    </Comp>
  );
}

function Check() {
  return <span className="ml-auto text-accent">✓</span>;
}
