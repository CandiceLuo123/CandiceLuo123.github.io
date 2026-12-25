import {
  FAVORITES_EVENT,
  FAVORITES_KEY,
  LIKES_EVENT,
  LIKES_KEY,
  fetchLikeCount,
  getFavorites,
  hasLiked,
  likePost,
  toggleFavorite,
} from './engagement';

/**
 * Browser-side wiring for like + favorite buttons. Any page can opt in by
 * rendering buttons with [data-like-btn] / [data-fav-btn] and the matching
 * data-slug. Header badges use [data-fav-count].
 */

let initialized = false;
let toastEl: HTMLElement | null = null;
let toastTimer: number | undefined;

const countFormatter = new Intl.NumberFormat('zh-CN');

function formatCount(value: number): string {
  return countFormatter.format(value);
}

function showToast(message: string, tone: 'info' | 'error' = 'info'): void {
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.className = 'yy-toast';
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');
    document.body.appendChild(toastEl);
  }
  toastEl.textContent = message;
  toastEl.classList.toggle('is-error', tone === 'error');
  // Let the element enter the DOM before transitioning in.
  requestAnimationFrame(() => toastEl?.classList.add('is-visible'));
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl?.classList.remove('is-visible'), 2800);
}

function replayAnimation(el: HTMLElement, className: string): void {
  el.classList.remove(className);
  void el.offsetWidth;
  el.classList.add(className);
  el.addEventListener('animationend', () => el.classList.remove(className), { once: true });
}

export function initEngagement(): void {
  if (initialized) return;
  initialized = true;

  const likeButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-like-btn]'));
  const favButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-fav-btn]'));
  const likeCounts = new Map<string, number>();

  const buttonsFor = (buttons: HTMLButtonElement[], slug: string): HTMLButtonElement[] =>
    buttons.filter((btn) => btn.dataset.slug === slug);

  const syncBadges = (): void => {
    const count = getFavorites().length;
    document.querySelectorAll<HTMLElement>('[data-fav-count]').forEach((el) => {
      el.textContent = count > 99 ? '99+' : String(count);
      el.hidden = count === 0;
    });
  };

  const syncFavoriteButtons = (): void => {
    const favorites = new Set(getFavorites());
    for (const btn of favButtons) {
      const slug = btn.dataset.slug ?? '';
      const title = btn.dataset.title ?? '这篇文章';
      const active = favorites.has(slug);
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
      const label = btn.querySelector<HTMLElement>('[data-fav-label]');
      if (label) label.textContent = active ? '已收藏' : '收藏';
      btn.setAttribute('aria-label', active ? `取消收藏《${title}》` : `收藏《${title}》`);
      btn.title = active ? '已收藏，点击取消收藏' : '收藏这篇文章';
    }
    syncBadges();
  };

  const syncLikeButtons = (): void => {
    for (const btn of likeButtons) {
      const slug = btn.dataset.slug ?? '';
      const title = btn.dataset.title ?? '这篇文章';
      const liked = hasLiked(slug);
      btn.classList.toggle('is-liked', liked);
      btn.setAttribute('aria-pressed', String(liked));
      const label = btn.querySelector<HTMLElement>('[data-like-label]');
      if (label) label.textContent = liked ? '已赞' : '赞';
      btn.setAttribute('aria-label', liked ? `已点赞《${title}》` : `点赞《${title}》`);
      btn.title = liked ? '已经赞过啦 · 同一浏览器只计一次' : '喜欢就点个赞 · 同一浏览器只计一次';
      const count = likeCounts.get(slug);
      const countEl = btn.querySelector<HTMLElement>('[data-like-count]');
      if (countEl) {
        if (typeof count === 'number') {
          countEl.textContent = formatCount(count);
          countEl.hidden = false;
        } else {
          countEl.hidden = true;
        }
      }
    }
  };

  const loadCounts = (): void => {
    const slugs = [
      ...new Set(
        likeButtons.map((btn) => btn.dataset.slug ?? '').filter((slug) => slug.length > 0),
      ),
    ];
    for (const slug of slugs) {
      fetchLikeCount(slug)
        .then((value) => {
          likeCounts.set(slug, value);
          syncLikeButtons();
        })
        .catch(() => {
          /* Leave the count hidden; the like button stays usable. */
        });
    }
  };

  const handleLikeClick = (btn: HTMLButtonElement): void => {
    const slug = btn.dataset.slug;
    if (!slug) return;
    const group = buttonsFor(likeButtons, slug);
    if (hasLiked(slug)) {
      group.forEach((el) => replayAnimation(el, 'is-popping'));
      showToast('已经赞过这篇文章啦');
      return;
    }
    if (group.some((el) => el.dataset.busy === '1')) return;
    group.forEach((el) => {
      el.dataset.busy = '1';
      el.classList.add('is-busy');
      el.disabled = true;
    });
    likePost(slug)
      .then((value) => {
        likeCounts.set(slug, value);
        group.forEach((el) => {
          delete el.dataset.busy;
          el.classList.remove('is-busy');
          el.disabled = false;
        });
        syncLikeButtons();
        group.forEach((el) => replayAnimation(el, 'is-popping'));
        showToast('谢谢你的赞');
      })
      .catch(() => {
        group.forEach((el) => {
          delete el.dataset.busy;
          el.classList.remove('is-busy');
          el.disabled = false;
        });
        syncLikeButtons();
        group.forEach((el) => replayAnimation(el, 'is-shaking'));
        showToast('点赞没有成功，网络开了个小差，请稍后再试。', 'error');
      });
  };

  const handleFavoriteClick = (btn: HTMLButtonElement): void => {
    const slug = btn.dataset.slug;
    if (!slug) return;
    const favorite = toggleFavorite(slug);
    if (favorite) {
      replayAnimation(btn, 'is-popping');
      showToast('已收藏，可在顶部「收藏」里找到它');
    } else {
      showToast('已取消收藏');
    }
  };

  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const favBtn = target.closest<HTMLButtonElement>('[data-fav-btn]');
    if (favBtn) {
      handleFavoriteClick(favBtn);
      return;
    }
    const likeBtn = target.closest<HTMLButtonElement>('[data-like-btn]');
    if (likeBtn) handleLikeClick(likeBtn);
  });

  window.addEventListener(FAVORITES_EVENT, syncFavoriteButtons);
  window.addEventListener(LIKES_EVENT, syncLikeButtons);
  window.addEventListener('storage', (event) => {
    if (event.key === FAVORITES_KEY || event.key === null) syncFavoriteButtons();
    if (event.key === LIKES_KEY || event.key === null) syncLikeButtons();
  });

  syncFavoriteButtons();
  syncLikeButtons();
  loadCounts();
}
