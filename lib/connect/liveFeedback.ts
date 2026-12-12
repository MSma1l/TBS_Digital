import type { FeedbackItem, FeedbackPage } from "@/lib/api";

/** Reviews shown at first, and added by each "show more". */
export const PAGE_SIZE = 12;
/** How often an open, visible tab asks for changes. */
export const POLL_MS = 5_000;
/** The API's own cap for one request. */
const MAX_LIMIT = 50;
const MAX_BACKOFF_MS = 60_000;
/** A request that never settles must not stop the polling. */
const TIMEOUT_MS = 15_000;

export type LiveFeedback = {
  /** "error" only while nothing has ever loaded; later failures keep what is on screen. */
  status: "loading" | "ready" | "error";
  items: FeedbackItem[];
  average: number | null;
  count: number;
  /** Ids that arrived after the first load: these slide in. */
  fresh: ReadonlySet<string>;
  loadingMore: boolean;
  /** Client clock of the last update, for relative times. 0 before the first response. */
  now: number;
};

export const INITIAL_FEEDBACK: LiveFeedback = {
  status: "loading",
  items: [],
  average: null,
  count: 0,
  fresh: new Set(),
  loadingMore: false,
  now: 0,
};

export type LiveFeed = {
  stop: () => void;
  showMore: () => void;
  /** Put the visitor's own, just accepted review on screen without waiting for the next poll. */
  addOwn: (item: FeedbackItem) => void;
};

type Fetcher = (limit: number, offset: number) => Promise<FeedbackPage>;

function withTimeout<T>(promise: Promise<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), TIMEOUT_MS);
    promise.then(resolve, reject).finally(() => clearTimeout(timer));
  });
}

function uniqueById(items: FeedbackItem[]): FeedbackItem[] {
  const seen = new Set<string>();
  return items.filter((item) => !seen.has(item.id) && seen.add(item.id));
}

/**
 * The live review list behind /feedback. Each poll re-reads everything on screen and replaces it,
 * which is what makes new reviews appear and the ones removed by the admin disappear.
 *
 *  - one request at a time: whatever is asked for meanwhile runs right after the current one;
 *  - an answer requested before the visitor's own review was accepted is discarded (it would
 *    make that review blink out);
 *  - no polling in a hidden tab, an immediate refresh when it is shown again;
 *  - errors double the interval up to a minute and never clear the list.
 */
export function startLiveFeedback(fetchPage: Fetcher, onChange: (next: LiveFeedback) => void): LiveFeed {
  let state = INITIAL_FEEDBACK;
  let alive = true;
  let busy = false;
  let queued = false;
  let wantMore = false;
  let wanted = PAGE_SIZE;
  let epoch = 0;
  let failures = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const emit = (patch: Partial<LiveFeedback>) => {
    state = { ...state, ...patch, now: Date.now() };
    onChange(state);
  };

  /** Reviews [from, to), split into requests the API accepts. */
  const readRange = async (from: number, to: number): Promise<FeedbackPage> => {
    let page = await withTimeout(fetchPage(Math.min(MAX_LIMIT, to - from), from));
    let items = page.items;
    for (let at = from + MAX_LIMIT; at < to && at < page.count; at += MAX_LIMIT) {
      page = await withTimeout(fetchPage(Math.min(MAX_LIMIT, to - at), at));
      items = [...items, ...page.items];
    }
    return { ...page, items };
  };

  const schedule = () => {
    clearTimeout(timer);
    if (!alive || document.hidden) return;
    timer = setTimeout(refresh, Math.min(POLL_MS * 2 ** failures, MAX_BACKOFF_MS));
  };

  const refresh = async () => {
    clearTimeout(timer);
    if (busy) {
      queued = true;
      return;
    }
    busy = true;
    const startedAt = epoch;
    const more = wantMore;
    wantMore = false;
    try {
      const page = await (more ? readRange(state.items.length, Math.max(wanted, state.items.length + 1)) : readRange(0, wanted));
      failures = 0;
      if (alive && startedAt === epoch) {
        const items = uniqueById(more ? [...state.items, ...page.items] : page.items);
        const known = new Set(state.items.map((item) => item.id));
        const arrived = more || state.status !== "ready" ? [] : items.filter((item) => !known.has(item.id));
        emit({
          status: "ready",
          items,
          average: page.average,
          count: page.count,
          fresh: arrived.length ? new Set([...state.fresh, ...arrived.map((item) => item.id)]) : state.fresh,
          loadingMore: wantMore,
        });
      }
    } catch {
      failures += 1;
      if (alive) emit({ status: state.status === "ready" ? "ready" : "error", loadingMore: wantMore });
    }
    busy = false;
    if (!alive) return;
    if (queued) {
      queued = false;
      void refresh();
    } else {
      schedule();
    }
  };

  const onVisibility = () => {
    if (document.hidden) clearTimeout(timer);
    else void refresh();
  };

  document.addEventListener("visibilitychange", onVisibility);
  if (!document.hidden) void refresh();

  return {
    stop: () => {
      alive = false;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    },
    showMore: () => {
      if (state.loadingMore) return;
      wanted = state.items.length + PAGE_SIZE;
      wantMore = true;
      emit({ loadingMore: true });
      void refresh();
    },
    addOwn: (item) => {
      epoch += 1;
      const { items, average, count } = state;
      if (!items.some((known) => known.id === item.id)) {
        emit({
          items: [item, ...items],
          fresh: new Set([...state.fresh, item.id]),
          // Without a first answer the real totals are unknown, so they are left alone.
          ...(state.status === "ready" && {
            average: ((average ?? 0) * count + item.rating) / (count + 1),
            count: count + 1,
          }),
        });
      }
      void refresh();
    },
  };
}
