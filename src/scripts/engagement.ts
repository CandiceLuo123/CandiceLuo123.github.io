import { LIKES } from '../consts';

/**
 * Shared state for article likes and favorites.
 *
 * Favorites live in localStorage on the visitor's own device.
 * Likes are counted globally with the free Abacus counter API; a browser can
 * like an article once and the choice is remembered locally.
 */

export const FAVORITES_KEY = 'youyu:favorites:v1';
export const LIKES_KEY = 'youyu:likes:v1';
export const FAVORITES_EVENT = 'youyu:favorites-change';
export const LIKES_EVENT = 'youyu:likes-change';

const COUNT_PREFIX = 'youyu:likes-count:v1:';
const MEMORY_TTL = 60_000;
const SESSION_TTL = 120_000;
const REQUEST_TIMEOUT = 8_000;

function emit(name: string, detail: Record<string, unknown>): void {
  window.dispatchEvent(new CustomEvent(name, { detail }));
}

function readList(key: string, fallback: string[]): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === 'string');
  } catch {
    return [...fallback];
  }
}

function writeList(key: string, list: string[]): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(list));
    return true;
  } catch {
    /* localStorage can be blocked in strict privacy modes */
    return false;
  }
}

/* -------------------------------------------------------------------------- */
/* Favorites                                                                  */
/* -------------------------------------------------------------------------- */

let favoritesFallback: string[] = [];

export function getFavorites(): string[] {
  return readList(FAVORITES_KEY, favoritesFallback);
}

export function isFavorite(slug: string): boolean {
  return getFavorites().includes(slug);
}

/** Add or remove a favorite. Returns the new favorite state. */
export function toggleFavorite(slug: string): boolean {
  const list = getFavorites();
  const index = list.indexOf(slug);
  let favorite: boolean;
  if (index >= 0) {
    list.splice(index, 1);
    favorite = false;
  } else {
    list.unshift(slug);
    favorite = true;
  }
  favoritesFallback = list;
  writeList(FAVORITES_KEY, list);
  emit(FAVORITES_EVENT, { slug, favorite, count: list.length });
  return favorite;
}

/* -------------------------------------------------------------------------- */
/* Likes                                                                      */
/* -------------------------------------------------------------------------- */

let likesFallback: string[] = [];

export function getLikedSlugs(): string[] {
  return readList(LIKES_KEY, likesFallback);
}

export function hasLiked(slug: string): boolean {
  return getLikedSlugs().includes(slug);
}

export function markLiked(slug: string): void {
  const list = getLikedSlugs();
  if (!list.includes(slug)) {
    list.unshift(slug);
    likesFallback = list;
    writeList(LIKES_KEY, list);
  }
  emit(LIKES_EVENT, { slug });
}

function likeKey(slug: string): string {
  return `${LIKES.keyPrefix}${slug}`.replace(/[^A-Za-z0-9_.-]/g, '-');
}

function counterUrl(action: 'get' | 'hit', slug: string): string {
  return `${LIKES.apiBase}/${action}/${LIKES.namespace}/${likeKey(slug)}`;
}

async function requestCount(url: string): Promise<number> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT);
  try {
    const res = await fetch(url, {
      method: 'GET',
      cache: 'no-store',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (res.status === 404) return 0;
    if (!res.ok) throw new Error(`counter request failed: ${res.status}`);
    const data = (await res.json()) as { value?: unknown };
    if (typeof data.value !== 'number' || !Number.isFinite(data.value)) {
      throw new Error('counter response malformed');
    }
    return Math.max(0, Math.round(data.value));
  } finally {
    window.clearTimeout(timer);
  }
}

const countMemory = new Map<string, { at: number; value: number }>();
const countInflight = new Map<string, Promise<number>>();

function readSessionCount(slug: string): { at: number; value: number } | null {
  try {
    const raw = sessionStorage.getItem(COUNT_PREFIX + slug);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { at?: unknown; value?: unknown };
    if (typeof parsed.at !== 'number' || typeof parsed.value !== 'number') return null;
    return { at: parsed.at, value: parsed.value };
  } catch {
    return null;
  }
}

function writeSessionCount(slug: string, at: number, value: number): void {
  try {
    sessionStorage.setItem(COUNT_PREFIX + slug, JSON.stringify({ at, value }));
  } catch {
    /* sessionStorage can be blocked in strict privacy modes */
  }
}

function cacheCount(slug: string, value: number): void {
  const at = Date.now();
  countMemory.set(slug, { at, value });
  writeSessionCount(slug, at, value);
}

/** Read an article's total likes. Cached briefly in memory and per browser tab. */
export async function fetchLikeCount(slug: string, force = false): Promise<number> {
  const now = Date.now();
  if (!force) {
    const cached = countMemory.get(slug);
    if (cached && now - cached.at < MEMORY_TTL) return cached.value;
    const stored = readSessionCount(slug);
    if (stored && now - stored.at < SESSION_TTL) {
      countMemory.set(slug, stored);
      return stored.value;
    }
  }
  const pending = countInflight.get(slug);
  if (pending) return pending;
  const task = requestCount(counterUrl('get', slug))
    .then((value) => {
      cacheCount(slug, value);
      return value;
    })
    .finally(() => {
      countInflight.delete(slug);
    });
  countInflight.set(slug, task);
  return task;
}

/** Count one like on the server, remember it locally, and return the new total. */
export async function likePost(slug: string): Promise<number> {
  const value = await requestCount(counterUrl('hit', slug));
  markLiked(slug);
  cacheCount(slug, value);
  return value;
}
