// src/pages/PublicMemory.jsx
import { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getPublicMemory } from "../services/public";
import {
  listComments,
  addComment,
  deleteComment,
  toggleLike,
} from "../services/engage";
import EventCard from "../features/memories/EventCard";
import { useAuth } from "../features/auth/AuthProvider";

export default function PublicMemory() {
  const { id } = useParams();
  const { user, isAuthed } = useAuth();

  const [mem, setMem] = useState(null);
  const [err, setErr] = useState("");

  // likes
  const [likeInfo, setLikeInfo] = useState({ likes: 0, liked: false });

  // comments
  const [comments, setComments] = useState(null);
  const [commentText, setCommentText] = useState("");

  useEffect(() => {
    (async () => {
      try {
        setErr("");
        const data = await getPublicMemory(id);
        setMem(data);
        setLikeInfo({ likes: data.likesCount ?? 0, liked: !!data.liked });
        const c = await listComments(Number(id));
        setComments(Array.isArray(c.items) ? c.items : c);
      } catch (e) {
        setErr(e?.response?.data?.error || "Not found");
        setMem(null);
      }
    })();
  }, [id]);

  const events = useMemo(
    () =>
      (mem?.events || [])
        .slice()
        .sort((a, b) => new Date(a.date) - new Date(b.date)),
    [mem]
  );

  const base =
    import.meta.env.VITE_API_URL?.replace("/api/engage", "") ||
    "http://localhost:4000";
  const urlFor = (p) => (p ? new URL(p, base).toString() : null);

  const onLike = async () => {
    if (!isAuthed) return;
    try {
      const data = await toggleLike(Number(id));
      setLikeInfo(data); // { liked, likes }
    } catch (_) {}
  };

  const onDeleteComment = async (commentId) => {
    try {
      await deleteComment(commentId);
      setComments((prev) => (prev || []).filter((c) => c.id !== commentId));
    } catch (_) {}
  };

  if (!mem) {
    return (
      <div className="container mx-auto px-4 py-12">
        {err ? (
          <div className="text-red-400">{err}</div>
        ) : (
          <div className="text-gray-400">Loading…</div>
        )}
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">{mem.title}</h1>
          <div className="mt-1 text-xs text-gray-500">
            by{" "}
            <Link
              to={`/u/${mem.owner?.id}`}
              className="text-indigo-400 hover:underline"
            >
              {mem.owner?.name ?? "Someone"}
            </Link>
          </div>

          <p className="text-xs text-gray-500 mt-1">
            {mem.eventsCount ?? 0} events •{" "}
            {likeInfo.likes ?? mem.likesCount ?? 0} likes •{" "}
            {mem.commentsCount ?? 0} comments
          </p>
        </div>
        <Link
          to="/app"
          className="px-4 py-2 rounded-lg bg-gray-800 text-gray-200 hover:bg-gray-700"
        >
          Back to Feed
        </Link>
      </div>

      {/* Like button */}
      <div className="mt-4 flex items-center gap-3">
        <button
          onClick={onLike}
          className={`px-3 py-2 rounded-lg ${
            likeInfo.liked
              ? "bg-indigo-600 text-white"
              : "bg-gray-800 text-gray-200 hover:bg-gray-700"
          }`}
        >
          {likeInfo.liked ? "♥ Liked" : "♡ Like"}
        </button>
        <div className="text-sm text-gray-400">
          {likeInfo.likes} {likeInfo.likes === 1 ? "like" : "likes"}
        </div>
      </div>

      {/* Timeline */}
      <div className="mt-8 relative">
        <div className="absolute left-4 top-0 bottom-0 w-px bg-gray-800" />
        <ol className="space-y-6">
          {events.map((e) => (
            <li key={e.id} className="relative pl-10">
              <span className="absolute left-3 top-2 h-2 w-2 rounded-full bg-indigo-500 ring-4 ring-gray-950" />
              <EventCard
                event={{
                  id: e.id,
                  type: e.type.toLowerCase(),
                  title: e.title,
                  content: e.body,
                  url: urlFor(e.mediaPath),
                  date: e.date,
                }}
              />
            </li>
          ))}
        </ol>
      </div>

      {/* Comments */}
      <div className="mt-10 rounded-2xl border border-gray-800 bg-gray-900 p-5">
        <h3 className="text-lg font-semibold text-white">Comments</h3>
        {comments === null ? (
          <div className="text-gray-400 mt-3">Loading comments…</div>
        ) : comments.length === 0 ? (
          <div className="text-gray-400 mt-3">No comments yet.</div>
        ) : (
          <ul className="mt-4 space-y-4">
            {comments.map((c) => (
              <li key={c.id} className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-sm text-gray-300">
                    <span className="font-medium text-gray-100">
                      {c.user?.name ?? "User"}
                    </span>
                    <span className="text-gray-500">
                      {" "}
                      • {new Date(c.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <div className="text-gray-200">{c.body}</div>
                </div>
                {isAuthed && user?.id === c.user?.id && (
                  <button
                    onClick={() => onDeleteComment(c.id)}
                    className="h-8 px-3 rounded-lg bg-gray-800 text-gray-200 hover:bg-gray-700"
                  >
                    Delete
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}

        {isAuthed && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!commentText.trim()) return;
              const created = await addComment(Number(id), commentText.trim());
              setCommentText("");
              setComments((prev) => [...(prev || []), created]);
            }}
            className="mt-5 flex items-center gap-2"
          >
            <input
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a comment…"
              className="flex-1 rounded-lg border border-gray-800 bg-gray-950 text-gray-100 px-3 py-2"
            />
            <button className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700">
              Post
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
