"use client";
import { useSyncExternalStore } from "react";

// Tiny localStorage-backed sets: saved works and visited works.
type Key = "met.saved" | "met.visited";
const listeners = new Set<() => void>();
const cache = new Map<Key, number[]>();
const EMPTY: number[] = [];

function read(key: Key): number[] {
  if (typeof window === "undefined") return EMPTY;
  if (!cache.has(key)) {
    try {
      cache.set(key, JSON.parse(localStorage.getItem(key) || "[]"));
    } catch {
      cache.set(key, []);
    }
  }
  return cache.get(key)!;
}

function write(key: Key, ids: number[]) {
  cache.set(key, ids);
  try {
    localStorage.setItem(key, JSON.stringify(ids));
  } catch {}
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useIdSet(key: Key) {
  const ids = useSyncExternalStore(subscribe, () => read(key), () => EMPTY);
  const has = (id: number) => ids.includes(id);
  const toggle = (id: number) => write(key, has(id) ? ids.filter((x) => x !== id) : [...ids, id]);
  return { ids, has, toggle };
}
