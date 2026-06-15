// "Dev Pulse" — a live, auto-updating feed of noteworthy developer news
// (AI launches, dev-world updates, new repos) pulled client-side from the
// public Hacker News Algolia API. No key, CORS-enabled. Cached in localStorage
// so it shows instantly and refreshes in the background.

export interface NewsItem {
  id: string;
  title: string;
  url: string;
  source: string;
  points: number;
  comments: number;
  createdAt: number; // ms epoch
}

const CACHE_KEY = "quizbit:news:v1";
const TTL_MS = 15 * 60 * 1000;
const ENDPOINT =
  "https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=30";

interface Cache {
  at: number;
  items: NewsItem[];
}

function hostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "news.ycombinator.com";
  }
}

function readCache(): Cache | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    return raw ? (JSON.parse(raw) as Cache) : null;
  } catch {
    return null;
  }
}

export function loadCachedNews(): NewsItem[] {
  return readCache()?.items ?? [];
}

export async function fetchNews(force = false): Promise<NewsItem[]> {
  const cached = readCache();
  if (!force && cached && Date.now() - cached.at < TTL_MS) {
    return cached.items;
  }
  try {
    const res = await fetch(ENDPOINT, { cache: "no-store" });
    if (!res.ok) throw new Error(`status ${res.status}`);
    const data = await res.json();
    const items: NewsItem[] = (data.hits ?? [])
      .filter((h: { title?: string }) => !!h.title)
      .map(
        (h: {
          objectID: string;
          title: string;
          url?: string;
          points?: number;
          num_comments?: number;
          created_at_i?: number;
        }): NewsItem => {
          const url =
            h.url || `https://news.ycombinator.com/item?id=${h.objectID}`;
          return {
            id: String(h.objectID),
            title: h.title,
            url,
            source: h.url ? hostname(h.url) : "Hacker News",
            points: h.points ?? 0,
            comments: h.num_comments ?? 0,
            createdAt: h.created_at_i ? h.created_at_i * 1000 : Date.now(),
          };
        },
      )
      .sort((a: NewsItem, b: NewsItem) => b.points - a.points)
      .slice(0, 12);

    if (items.length && typeof window !== "undefined") {
      try {
        window.localStorage.setItem(
          CACHE_KEY,
          JSON.stringify({ at: Date.now(), items } satisfies Cache),
        );
      } catch {
        /* ignore quota */
      }
    }
    return items.length ? items : (cached?.items ?? []);
  } catch {
    return cached?.items ?? [];
  }
}

export function timeAgo(ms: number): string {
  const s = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}
