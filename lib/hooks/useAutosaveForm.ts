"use client";

import { useEffect, useRef } from "react";
import type { FieldValues, UseFormReturn } from "react-hook-form";

interface UseAutosaveFormOptions<TValues extends FieldValues> {
  form: UseFormReturn<TValues>;
  storageKey: string;
  debounceMs?: number;
}

export function useAutosaveForm<TValues extends FieldValues>({
  form,
  storageKey,
  debounceMs = 600
}: UseAutosaveFormOptions<TValues>): void {
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const raw = typeof window !== "undefined" ? window.localStorage.getItem(storageKey) : null;
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as TValues;
        form.reset(parsed);
      } catch {
        // ignore corrupted state
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);

  useEffect(() => {
    const subscription = form.watch((values) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = setTimeout(() => {
        try {
          window.localStorage.setItem(storageKey, JSON.stringify(values ?? {}));
        } catch {
          // ignore quota errors
        }
      }, debounceMs);
    });

    return () => subscription.unsubscribe();
  }, [debounceMs, form, storageKey]);
}

