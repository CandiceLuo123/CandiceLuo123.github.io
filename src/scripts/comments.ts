import { COMMENTS } from '../consts';

export interface GitHubUser {
  login: string;
  avatar_url: string;
  html_url: string;
}

export interface RepoIssue {
  number: number;
  title: string;
  body: string | null;
  html_url: string;
  created_at: string;
  updated_at: string;
  comments: number;
  user: GitHubUser | null;
}

export interface RepoComment {
  id: number;
  body: string;
  html_url: string;
  created_at: string;
  updated_at: string;
  user: GitHubUser | null;
}

export interface GuestbookEntry {
  issue: RepoIssue;
  name: string;
  message: string;
  isOwner: boolean;
  pinned: boolean;
}

const API_ROOT = 'https://api.github.com';
const REPO_PATH = `/repos/${COMMENTS.owner}/${COMMENTS.repo}`;

export const REPO_URL = `https://github.com/${COMMENTS.owner}/${COMMENTS.repo}`;
export const ISSUES_URL = `${REPO_URL}/issues`;

export const issueWebUrl = (issueNumber: number): string => `${ISSUES_URL}/${issueNumber}`;

export function newIssueWebUrl(title: string, body: string): string {
  return `${ISSUES_URL}/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
}

export class GitHubApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'GitHubApiError';
    this.status = status;
  }
}

async function request<T>(path: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_ROOT}${path}`, {
      headers: { Accept: 'application/vnd.github+json' },
    });
  } catch {
    throw new GitHubApiError('网络似乎断开了，检查网络后再试试。', 0);
  }

  if (!response.ok) {
    if (response.status === 403 || response.status === 429) {
      throw new GitHubApiError('GitHub API 请求有点频繁，休息一会儿再试。', response.status);
    }
    if (response.status === 404) {
      throw new GitHubApiError('没有找到对应的仓库或 Issues。', response.status);
    }
    throw new GitHubApiError(`GitHub 返回了错误（${response.status}）。`, response.status);
  }

  return (await response.json()) as T;
}

/**
 * Two lightweight cache layers keep unauthenticated GitHub API usage low:
 * an in-memory cache for refreshes inside one page, and sessionStorage so
 * moving between the guestbook and articles does not re-fetch the same issues.
 */
const MEMORY_TTL = 60_000;
const SESSION_TTL = 120_000;
const SESSION_PREFIX = 'youyu:gh:v1:';

function sessionGet<T>(key: string): { at: number; data: T } | null {
  try {
    const raw = sessionStorage.getItem(SESSION_PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { at?: unknown; data?: T };
    if (typeof parsed.at !== 'number' || !('data' in parsed)) return null;
    return { at: parsed.at, data: parsed.data as T };
  } catch {
    return null;
  }
}

function sessionSet<T>(key: string, data: T): void {
  try {
    sessionStorage.setItem(SESSION_PREFIX + key, JSON.stringify({ at: Date.now(), data }));
  } catch {
    /* sessionStorage can be blocked in strict privacy modes */
  }
}

let issueCache: { at: number; items: RepoIssue[] } | null = null;

export async function fetchOpenIssues(force = false): Promise<RepoIssue[]> {
  const now = Date.now();
  if (!force) {
    if (issueCache && now - issueCache.at < MEMORY_TTL) {
      return issueCache.items;
    }
    const stored = sessionGet<RepoIssue[]>('issues');
    if (stored && now - stored.at < SESSION_TTL) {
      issueCache = { at: stored.at, items: stored.data };
      return stored.data;
    }
  }

  const raw = await request<Array<RepoIssue & { pull_request?: unknown }>>(
    `${REPO_PATH}/issues?state=open&per_page=100&sort=created&direction=desc`,
  );
  const items = raw.filter((item) => !item.pull_request);
  issueCache = { at: Date.now(), items };
  sessionSet('issues', items);
  return items;
}

const commentCache = new Map<number, { at: number; items: RepoComment[] }>();

export async function fetchIssueComments(issueNumber: number, force = false): Promise<RepoComment[]> {
  const now = Date.now();
  if (!force) {
    const cached = commentCache.get(issueNumber);
    if (cached && now - cached.at < MEMORY_TTL) return cached.items;
    const stored = sessionGet<RepoComment[]>(`comments:${issueNumber}`);
    if (stored && now - stored.at < SESSION_TTL) {
      commentCache.set(issueNumber, { at: stored.at, items: stored.data });
      return stored.data;
    }
  }

  const items = await request<RepoComment[]>(
    `${REPO_PATH}/issues/${issueNumber}/comments?per_page=100&sort=created&direction=asc`,
  );
  commentCache.set(issueNumber, { at: Date.now(), items });
  sessionSet(`comments:${issueNumber}`, items);
  return items;
}

/* --------------------------------------------------------------------------
   Article threads: one open issue per post, titled `[评论] <slug>`
   -------------------------------------------------------------------------- */

export const threadTitle = (slug: string): string => `${COMMENTS.threadPrefix} ${slug}`;

export function findThreadIssue(issues: RepoIssue[], slug: string): RepoIssue | null {
  const wanted = threadTitle(slug);
  return issues.find((issue) => issue.title.trim() === wanted) ?? null;
}

/** Fallback link that works even when the API is rate-limited. */
export function threadSearchUrl(slug: string): string {
  const query = `is:issue "${threadTitle(slug)}"`;
  return `${ISSUES_URL}?q=${encodeURIComponent(query)}`;
}

/* --------------------------------------------------------------------------
   Guestbook: one open issue per note, titled `[留言] <name>`
   -------------------------------------------------------------------------- */

const guestbookMarkerPattern = /<!--\s*youyu:guestbook\s*-->/gi;

export function normalizeGuestbookName(input: string): string {
  const cleaned = input
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return (cleaned || '路过的人').slice(0, COMMENTS.maxGuestbookName);
}

export function guestbookIssueTitle(name: string): string {
  return `${COMMENTS.guestbookPrefix} ${name}`;
}

export function guestbookIssueBody(message: string): string {
  return `${message}\n\n${COMMENTS.guestbookMarker}`;
}

export function cleanIssueBody(body: string | null): string {
  return (body ?? '').replace(guestbookMarkerPattern, '').trim();
}

export function toGuestbookEntry(issue: RepoIssue): GuestbookEntry | null {
  const title = issue.title.trim();
  if (!title.startsWith(COMMENTS.guestbookPrefix)) return null;

  const rawName = title.slice(COMMENTS.guestbookPrefix.length).trim();
  const login = issue.user?.login ?? '';
  const name = (rawName || login || '路过的人').slice(0, 40);
  const message = cleanIssueBody(issue.body) || '（这条留言没有正文）';
  const isOwner = login.toLowerCase() === COMMENTS.owner.toLowerCase();

  return { issue, name, message, isOwner, pinned: isOwner };
}

export function collectGuestbookEntries(issues: RepoIssue[]): GuestbookEntry[] {
  const entries = issues
    .map(toGuestbookEntry)
    .filter((entry): entry is GuestbookEntry => entry !== null);

  const byNewest = (a: GuestbookEntry, b: GuestbookEntry): number =>
    Date.parse(b.issue.created_at) - Date.parse(a.issue.created_at);

  // Notes from the blog owner are pinned at the top; visitor notes follow, newest first.
  return [
    ...entries.filter((entry) => entry.isOwner).sort(byNewest),
    ...entries.filter((entry) => !entry.isOwner).sort(byNewest),
  ];
}

/* --------------------------------------------------------------------------
   Small shared rendering helpers
   -------------------------------------------------------------------------- */

export function createEl<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function truncateText(text: string, limit = 1200): string {
  const trimmed = text.trim();
  return trimmed.length > limit ? `${trimmed.slice(0, limit).trimEnd()}…` : trimmed;
}

export function formatFullDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
}

export function formatTimeAgo(iso: string): string {
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return '';

  const diff = Date.now() - time;
  if (diff < 60_000) return '刚刚';
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)} 分钟前`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)} 小时前`;
  if (diff < 7 * 86_400_000) return `${Math.floor(diff / 86_400_000)} 天前`;
  return formatFullDate(iso);
}

function safeAvatarUrl(url: string | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && parsed.hostname === 'avatars.githubusercontent.com'
      ? parsed.href
      : null;
  } catch {
    return null;
  }
}

export function createAvatar(user: GitHubUser | null, size = 40): HTMLElement {
  const wrap = createEl('span', 'cm-avatar');
  wrap.style.setProperty('--avatar-size', `${size}px`);
  wrap.setAttribute('aria-hidden', 'true');

  const fallback = () => {
    wrap.replaceChildren();
    wrap.classList.add('is-fallback');
    wrap.textContent = (user?.login ?? '?').slice(0, 1).toUpperCase();
  };

  const src = safeAvatarUrl(user?.avatar_url);
  if (!src) {
    fallback();
    return wrap;
  }

  const img = createEl('img');
  img.src = src;
  img.alt = '';
  img.width = size;
  img.height = size;
  img.loading = 'lazy';
  img.decoding = 'async';
  img.referrerPolicy = 'no-referrer';
  img.addEventListener('error', fallback, { once: true });
  wrap.append(img);
  return wrap;
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : '出了点意外，请稍后再试。';
}
