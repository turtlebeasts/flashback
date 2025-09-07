// src/pages/AppHome.jsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listPublicMemories, searchPublicMemories } from "../services/public";

export default function AppHome() {
  const [page, setPage] = useState(1);
  const [resp, setResp] = useState(null);
  const [err, setErr] = useState("");

  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);

  // load paginated feed
  useEffect(() => {
    (async () => {
      try {
        setErr("");
        const data = await listPublicMemories({ page, limit: 12 });
        setResp(data);
      } catch (e) {
        setErr(e?.response?.data?.error || "Failed to load feed");
        setResp({ items: [], total: 0, page, limit: 12 });
      }
    })();
  }, [page]);

  // search dropdown
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    const t = setTimeout(async () => {
      try {
        const data = await searchPublicMemories(query);
        setResults(data);
      } catch {
        setResults([]);
      }
    }, 300); // debounce
    return () => clearTimeout(t);
  }, [query]);

  const items = resp?.items || [];
  const totalPages = resp ? Math.max(1, Math.ceil(resp.total / resp.limit)) : 1;

  return (
    <div>
      <h2 className="text-2xl font-bold text-white">Your Feed</h2>
      <p className="text-gray-400 mt-2">See memories shared publicly.</p>

      {/* Search bar */}
      <div className="relative mt-6 max-w-md">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search memories..."
          className="w-full rounded-lg border border-gray-800 bg-gray-950 text-gray-100 px-3 py-2"
        />
        {results.length > 0 && (
          <div className="absolute left-0 right-0 mt-1 rounded-lg border border-gray-800 bg-gray-900 shadow-lg z-10">
            {results.map((m) => (
              <Link
                key={m.id}
                to={`/app/m/${m.id}`}
                className="block px-4 py-2 text-sm text-gray-200 hover:bg-gray-800"
                onClick={() => {
                  setQuery("");
                  setResults([]);
                }}
              >
                {m.title}
                <span className="text-xs text-gray-400 ml-2">
                  by {m.owner?.name}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>

      {err && <div className="text-sm text-red-400 mt-4">{err}</div>}

      {!resp ? (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="rounded-2xl border border-gray-800 bg-gray-900 p-5 animate-pulse"
            >
              <div className="h-36 rounded-xl bg-gray-800 mb-4" />
              <div className="h-5 w-2/3 bg-gray-800 rounded mb-2" />
              <div className="h-4 w-5/6 bg-gray-800 rounded" />
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-gray-800 bg-gray-900 p-8 text-center text-gray-400">
          No public memories yet. Be the first to share one!
        </div>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((m) => (
              <Link
                key={m.id}
                to={`/app/m/${m.id}`}
                className="rounded-2xl border border-gray-800 bg-gray-900/80 hover:bg-gray-900 transition p-5 block"
              >
                <div className="h-36 rounded-xl bg-gradient-to-br from-indigo-900 to-purple-900 mb-4" />
                <h3 className="text-lg font-semibold text-white">{m.title}</h3>
                {m.description && (
                  <p className="text-sm text-gray-400 mt-1 line-clamp-2">
                    {m.description}
                  </p>
                )}
                <div className="mt-3 text-xs text-gray-500 flex items-center gap-3">
                  <span>{m.eventsCount ?? 0} events</span>
                  <span>•</span>
                  <span>{m.likesCount ?? 0} likes</span>
                  <span>•</span>
                  <span>{m.commentsCount ?? 0} comments</span>
                </div>
                <div className="mt-1 text-xs text-gray-500">
                  by {m.owner?.name ?? "Someone"}
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-8 flex items-center justify-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-3 py-2 rounded-lg bg-gray-800 text-gray-200 disabled:opacity-50"
            >
              Prev
            </button>
            <span className="text-gray-400 text-sm">
              Page {page} / {totalPages}
            </span>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-2 rounded-lg bg-gray-800 text-gray-200 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}
