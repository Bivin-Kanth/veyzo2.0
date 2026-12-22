import { useCallback, useReducer, useRef } from 'react';
import { loadStore, saveStore } from './communities';

/* The saved reviews and chats. update(fn) hands fn a copy to change, saves it and redraws.
   It returns false if the browser could not save. latest() reads the newest version right away. */
export function useStore() {
  const ref = useRef(null);
  ref.current ??= loadStore();
  const [, redraw] = useReducer((n) => n + 1, 0);
  const latest = useCallback(() => ref.current, []);
  const update = useCallback((change) => {
    const next = structuredClone(ref.current);
    change(next);
    ref.current = next;
    const saved = saveStore(next);
    redraw();
    return saved;
  }, []);
  return [ref.current, update, latest];
}
