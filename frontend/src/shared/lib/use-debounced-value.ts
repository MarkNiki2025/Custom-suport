"use client"
import { useEffect, useState } from "react";

// Returns `value` only after it stopped changing for `delayMs`.
// Used for search inputs, so the API isn't called on every keystroke
export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
