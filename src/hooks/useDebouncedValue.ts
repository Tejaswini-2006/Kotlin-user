import { useEffect, useState } from 'react';

/**
 * Debounces rapidly changing user inputs (e.g., live message typing)
 * so scoring runs smoothly without unnecessary re-renders.
 */
export function useDebouncedValue<T>(value: T, delayMs = 200): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
