import { useCallback, useState } from "react";

interface H<T> {
  past: T[];
  present: T;
  future: T[];
  /** State before a run of live (uncommitted) edits. */
  base: T | null;
}

/** Undo/redo state. `commit:false` updates live (e.g. while dragging a slider)
 *  and is folded into one undo step on the next commit / flush. */
export function useHistory<T>(initial: T, limit = 80) {
  const [h, setH] = useState<H<T>>({ past: [], present: initial, future: [], base: null });

  const set = useCallback(
    (updater: T | ((prev: T) => T), commit = true) => {
      setH((s) => {
        const next = typeof updater === "function" ? (updater as (p: T) => T)(s.present) : updater;
        if (next === s.present) return s;
        if (!commit) return { ...s, present: next, base: s.base ?? s.present };
        return { past: [...s.past, s.base ?? s.present].slice(-limit), present: next, future: [], base: null };
      });
    },
    [limit],
  );

  const flush = useCallback(() => {
    setH((s) => (s.base === null ? s : { past: [...s.past, s.base].slice(-limit), present: s.present, future: [], base: null }));
  }, [limit]);

  const undo = useCallback(() => {
    setH((s) => {
      const past = s.base !== null ? [...s.past, s.base] : s.past;
      if (!past.length) return s;
      return { past: past.slice(0, -1), present: past[past.length - 1], future: [s.present, ...s.future], base: null };
    });
  }, []);

  const redo = useCallback(() => {
    setH((s) => (s.future.length ? { past: [...s.past, s.present], present: s.future[0], future: s.future.slice(1), base: null } : s));
  }, []);

  return {
    value: h.present,
    set,
    flush,
    undo,
    redo,
    canUndo: h.past.length > 0 || h.base !== null,
    canRedo: h.future.length > 0,
  };
}
