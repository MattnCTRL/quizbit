"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { fetchNews, loadCachedNews, timeAgo, type NewsItem } from "@/lib/news";

export default function DevPulse() {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cached = loadCachedNews();
    if (cached.length) {
      setItems(cached);
      setLoading(false);
    }
    let active = true;
    const load = async () => {
      const n = await fetchNews();
      if (!active) return;
      if (n.length) setItems(n);
      setLoading(false);
    };
    void load();
    const id = setInterval(() => void load(), 15 * 60 * 1000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, []);

  // Gracefully render nothing if the feed is unavailable (offline, blocked).
  if (!loading && items.length === 0) return null;

  const top = items.slice(0, 6);

  return (
    <section className="mt-14 w-full text-left">
      <div className="mb-3 flex items-center gap-2">
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald opacity-60" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald" />
        </span>
        <h3 className="font-display text-lg font-bold text-ink">Dev Pulse</h3>
        <span className="text-xs text-muted">what developers are reading right now</span>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {loading && items.length === 0
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="glass h-[4.5rem] animate-pulse rounded-2xl" />
            ))
          : top.map((it, i) => (
              <motion.a
                key={it.id}
                href={it.url}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i * 0.05, 0.3) }}
                className="glass group flex flex-col gap-1.5 rounded-2xl border-white/10 p-3 transition-all hover:-translate-y-0.5 hover:border-white/25"
              >
                <span className="line-clamp-2 text-sm font-semibold leading-snug text-ink transition-colors group-hover:text-white">
                  {it.title}
                </span>
                <span className="flex items-center gap-2 text-[0.7rem] text-muted">
                  <span className="max-w-[9rem] truncate">{it.source}</span>
                  <span className="text-amber">▲ {it.points}</span>
                  <span>· {timeAgo(it.createdAt)}</span>
                </span>
              </motion.a>
            ))}
      </div>

      <p className="mt-2 text-[0.65rem] text-muted/60">
        Live from Hacker News · refreshes automatically
      </p>
    </section>
  );
}
