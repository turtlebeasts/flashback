import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listPublicMemories } from "../services/public";

export default function Explore() {
  const [page, setPage] = useState(1);
  const [resp, setResp] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    (async () => {
      try {
        setErr("");
        setResp(await listPublicMemories({ page, limit: 12 }));
      } catch (e) {
        setErr(e?.response?.data?.error || "Failed to load");
        setResp({ items: [], total: 0, page, limit: 12 });
      }
    })();
  }, [page]);

  const items = resp?.items || [];
  const totalPages = resp ? Math.max(1, Math.ceil(resp.total / resp.limit)) : 1;

  return (
    <div className="container mx-auto px-4 py-12">
      <h2 className="text-3xl font-bold text-white">Explore Public Memories</h2>
      <p className="text-gray-400 mt-2">
        Browse timelines shared by the community.
      </p>

      {err && <div className="text-sm text-red-400 mt-4">{err}</div>}
      {!resp ? (
        <div className="text-gray-400 mt-6">Loading…</div>
      ) : items.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-gray-800 bg-gray-900 p-8 text-center text-gray-400">
          No public memories yet.
        </div>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {items.map((m) => (
              <Link
                key={m.id}
                to={`/m/${m.id}`}
                className="rounded-2xl border border-gray-800 bg-gray-900/80 hover:bg-gray-900 transition p-5 block"
              >
                <div className="h-36 rounded-xl bg-gradient-to-br from-indigo-900 to-purple-900 mb-4" />
                <h3 className="text-lg font-semibold text-white">{m.title}</h3>
                <p className="text-sm text-gray-400 mt-1 line-clamp-2">
                  {m.description}
                </p>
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
