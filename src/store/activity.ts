import { useSyncExternalStore } from "react";
import { activityFeed, type ActivityEvent } from "@/data/mockData";

/**
 * Live, app-wide AI activity feed.
 *
 * A tiny external store (subscribe via useSyncExternalStore) seeded from
 * mockData. Events added from ANY module appear everywhere instantly — the
 * dashboard feed and the top-bar bell both subscribe — and added events are
 * persisted to localStorage so they survive a refresh.
 */

const STORE_KEY = "munim.activity.v1";

function load(): ActivityEvent[] {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const added = JSON.parse(raw) as ActivityEvent[];
      return [...added, ...activityFeed];
    }
  } catch {
    /* ignore */
  }
  return [...activityFeed];
}

let events: ActivityEvent[] = load();
const seedLen = activityFeed.length;
let seq = 1000 + (events.length - seedLen);
const listeners = new Set<() => void>();

function persist() {
  try {
    const added = events.slice(0, events.length - seedLen);
    localStorage.setItem(STORE_KEY, JSON.stringify(added));
  } catch {
    /* ignore */
  }
}

/** Prepend a fresh AI activity event — reactive everywhere it's subscribed. */
export function addActivity(icon: string, text: string, module: ActivityEvent["module"]): void {
  events = [{ id: `live-${seq++}`, icon, text, timeAgo: "just now", module }, ...events];
  persist();
  listeners.forEach((l) => l());
}

/** Reset to the seed feed (drops persisted events). */
export function resetActivity(): void {
  events = [...activityFeed];
  persist();
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return events;
}

/** Subscribe a component to the live feed (newest first). */
export function useActivity(): ActivityEvent[] {
  return useSyncExternalStore(subscribe, getSnapshot);
}

/** Count of events added during this session (for the bell badge). */
export function useAddedCount(): number {
  return useActivity().length - seedLen;
}
