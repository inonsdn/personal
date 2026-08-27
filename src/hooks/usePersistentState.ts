import { useCallback, useState } from 'react';

/** localStorage-backed state that degrades to plain state in private modes. */
export function usePersistentState<T>(key: string, fallback: T, parse: (raw: string) => T | null) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) return fallback;
      const parsed = parse(raw);
      return parsed === null ? fallback : parsed;
    } catch {
      return fallback;
    }
  });

  const store = useCallback(
    (next: T) => {
      setValue(next);
      try {
        window.localStorage.setItem(key, String(next));
      } catch {
        // Storage can be unavailable (Safari private mode); the session still works.
      }
    },
    [key],
  );

  return [value, store] as const;
}
