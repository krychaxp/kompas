'use client';

import { useSyncExternalStore } from 'react';
import { THEME_STORAGE_KEY } from './theme-preference';

function getTheme() {
  const theme = document.documentElement.dataset.theme;
  return theme === 'light' || theme === 'dark' ? theme : 'system';
}

function applyTheme(theme: string | null) {
  if (theme === 'light' || theme === 'dark') {
    document.documentElement.dataset.theme = theme;
  } else {
    delete document.documentElement.dataset.theme;
  }
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributeFilter: ['data-theme'],
  });

  function syncTheme(event: StorageEvent) {
    if (
      (event.key === THEME_STORAGE_KEY || event.key === null) &&
      event.storageArea === window.localStorage
    ) {
      applyTheme(event.newValue);
    }
  }

  window.addEventListener('storage', syncTheme);
  return () => {
    observer.disconnect();
    window.removeEventListener('storage', syncTheme);
  };
}

export function ThemeSelect() {
  const theme = useSyncExternalStore(subscribe, getTheme, () => 'system');

  return (
    <label className="border-line bg-surface text-ink-muted inline-flex min-h-8 items-center gap-1.5 rounded-full border ps-3 pe-2 font-mono text-[11px]">
      <span>Motyw</span>
      <select
        className="bg-surface text-ink focus-visible:outline-accent rounded-sm py-1 focus-visible:outline-2 focus-visible:outline-offset-2"
        value={theme}
        onKeyDown={(event) => event.stopPropagation()}
        onChange={(event) => {
          const value = event.currentTarget.value;
          applyTheme(value);
          try {
            window.localStorage.setItem(THEME_STORAGE_KEY, value);
          } catch {
            // The current page still uses the selected theme without storage.
          }
        }}
      >
        <option value="system">Systemowy</option>
        <option value="light">Jasny</option>
        <option value="dark">Ciemny</option>
      </select>
    </label>
  );
}
