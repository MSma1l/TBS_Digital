"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { fetchFeedback, type FeedbackItem } from "@/lib/api";
import { INITIAL_FEEDBACK, startLiveFeedback, type LiveFeed, type LiveFeedback } from "@/lib/connect/liveFeedback";

/** The live review list for as long as the component is mounted (lib/connect/liveFeedback.ts). */
export function useLiveFeedback() {
  const [feed, setFeed] = useState<LiveFeedback>(INITIAL_FEEDBACK);
  const live = useRef<LiveFeed | null>(null);

  useEffect(() => {
    const started = startLiveFeedback(fetchFeedback, setFeed);
    live.current = started;
    return () => {
      started.stop();
      live.current = null;
    };
  }, []);

  const showMore = useCallback(() => live.current?.showMore(), []);
  const addOwn = useCallback((item: FeedbackItem) => live.current?.addOwn(item), []);
  return { feed, showMore, addOwn };
}
