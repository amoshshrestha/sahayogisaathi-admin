import { useEffect, useState } from "react";

const POLL_MS = 60_000;

export function usePendingCount(
  fetchCount: () => Promise<number>,
  changedEvent: string,
  enabled: boolean
): number {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!enabled) {
      setCount(0);

      return;
    }

    let cancelled = false;

    const refresh = () => {
      fetchCount()
        .then((pending) => {
          if (!cancelled) {
            setCount(pending);
          }
        })
        .catch(() => undefined);
    };

    refresh();

    const timer = setInterval(
      refresh,
      POLL_MS
    );

    window.addEventListener(
      changedEvent,
      refresh
    );

    window.addEventListener(
      "focus",
      refresh
    );

    return () => {
      cancelled = true;

      clearInterval(timer);

      window.removeEventListener(
        changedEvent,
        refresh
      );

      window.removeEventListener(
        "focus",
        refresh
      );
    };
  }, [fetchCount, changedEvent, enabled]);

  return count;
}
