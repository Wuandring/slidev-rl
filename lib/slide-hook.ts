import { onSlideLeave as slidevOnSlideLeave } from '@slidev/client';

/** Safely registers a Slidev slide-leave hook when running inside Slidev. */
export function useSafeSlideLeave(cb: () => void): void {
  try {
    if (typeof slidevOnSlideLeave === 'function') {
      slidevOnSlideLeave(cb);
    }
  } catch {
    // Ignore outside Slidev runtime
  }
}
