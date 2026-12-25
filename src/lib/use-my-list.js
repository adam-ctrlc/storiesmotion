"use client";

import { useSyncExternalStore } from "react";

// Title ids saved by the viewer. The key predates this hook, so lists people
// already saved keep working.
const KEY = "watchlist";
const EMPTY = [];
const listeners = new Set();

let lastRaw = null;
let lastIds = EMPTY;

function read() {
  try {
    const raw = localStorage.getItem(KEY) || "[]";
    if (raw !== lastRaw) {
      const parsed = JSON.parse(raw);
      lastRaw = raw;
      lastIds = Array.isArray(parsed) ? parsed.map(String) : EMPTY;
    }
  } catch {
    lastIds = EMPTY;
  }
  return lastIds;
}

function subscribe(listener) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function toggle(id) {
  const key = String(id);
  const ids = read();
  const next = ids.includes(key)
    ? ids.filter((x) => x !== key)
    : [key, ...ids];
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch (error) {
    console.error("Failed to save My List:", error);
  }
  listeners.forEach((listener) => listener());
}

/** Every component using this hook updates together when the list changes. */
export function useMyList() {
  const ids = useSyncExternalStore(subscribe, read, () => EMPTY);
  return { ids, has: (id) => ids.includes(String(id)), toggle };
}
