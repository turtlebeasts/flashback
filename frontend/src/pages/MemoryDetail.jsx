// src/pages/MemoryDetail.jsx
import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";

// Components
import EventCard from "../features/memories/EventCard";
import ConfirmModal from "../components/ConfirmModal";
import EditMemoryModal from "../features/memories/EditMemoryModal";
import EditEventModal from "../features/memories/EditEventModal";

// Services
import { getMemory, updateMemory, deleteMemory } from "../services/memories";
import { createEvent, updateEvent, deleteEvent } from "../services/events";
import {
  listComments,
  addComment,
  deleteComment,
  toggleLike,
} from "../services/engage";
import { useAuth } from "../features/auth/AuthProvider";

/* -------- Create Event Modal (inline) -------- */
function CreateEventModal({ open, onClose, onSubmit }) {
  const [type, setType] = useState("TEXT");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState(""); // TEXT only
  const [date, setDate] = useState("");
  const [file, setFile] = useState(null); // IMAGE/VIDEO
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (open) {
      setType("TEXT");
      setTitle("");
      setBody("");
      setDate("");
      setFile(null);
      setUploading(false);
      setProgress(0);
      setErr("");
    }
  }, [open]);

  if (!open) return null;

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setUploading(true);
    setProgress(0);
    try {
      await onSubmit({
        type,
        title: title.trim(),
        body: body.trim(),
        date,
        file,
        onProgress: (p) => setProgress(p),
      });
      onClose();
    } catch (e) {
      setErr(e?.response?.data?.error || "Failed to add event");
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <form
        onSubmit={submit}
        className="relative w-full max-w-lg rounded-2xl border border-gray-800 bg-gray-900 p-6 space-y-3"
      >
        <h3 className="text-xl font-semibold text-white">Add Event</h3>

        <div className="grid grid-cols-2 gap-3">
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            disabled={uploading}
            className="rounded-lg border border-gray-800 bg-gray-950 text-gray-100 px-3 py-2"
          >
            <option>TEXT</option>
            <option>IMAGE</option>
            <option>VIDEO</option>
          </select>
          <input
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            disabled={uploading}
            className="rounded-lg border border-gray-800 bg-gray-950 text-gray-100 px-3 py-2"
          />
        </div>

        <input
          placeholder="Title"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={uploading}
          className="w-full rounded-lg border border-gray-800 bg-gray-950 text-gray-100 px-3 py-2"
        />

        {type === "TEXT" ? (
          <textarea
            rows={4}
            placeholder="Write the moment…"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            disabled={uploading}
            className="w-full rounded-lg border border-gray-800 bg-gray-950 text-gray-100 px-3 py-2"
          />
        ) : (
          <input
            type="file"
            accept={type === "IMAGE" ? "image/*" : "video/*"}
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            disabled={uploading}
            className="w-full text-sm text-gray-300 file:mr-3 file:px-3 file:py-2 file:rounded-lg file:border-0 file:bg-gray-800 file:text-gray-200"
          />
        )}

        {uploading && (
          <div className="w-full h-2 bg-gray-800 rounded overflow-hidden">
            <div
              className="h-full bg-indigo-600 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
        {err && <div className="text-sm text-red-400">{err}</div>}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-gray-800 text-gray-200 hover:bg-gray-700"
            disabled={uploading}
          >
            Cancel
          </button>
          <button
            className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60"
            disabled={uploading}
          >
            {uploading ? "Uploading…" : "Add"}
          </button>
        </div>
      </form>
    </div>
  );
}

/* ---------------------- Page ---------------------- */
export default function MemoryDetail() {
  const { id } = useParams();
  const { user, isAuthed } = useAuth();

  // data
  const [mem, setMem] = useState(null);
  const [err, setErr] = useState("");

  // modals
  const [addOpen, setAddOpen] = useState(false);
  const [editMemOpen, setEditMemOpen] = useState(false);
  const [editEvent, setEditEvent] = useState(null);

  // confirms
  const [confirmMem, setConfirmMem] = useState(false);
  const [deletingEventId, setDeletingEventId] = useState(null);

  // likes & comments
  const [likeInfo, setLikeInfo] = useState({ likes: 0, liked: false });
  const [comments, setComments] = useState(null);
  const [commentText, setCommentText] = useState("");

  // load memory + likes/comments
  async function load() {
    try {
      setErr("");
      const data = await getMemory(id);
      setMem(data);
      setLikeInfo({ likes: data.likesCount ?? 0, liked: !!data.liked });

      const c = await listComments(data.id);
      // If your /comments endpoint is paginated, adjust here (e.g., c.items)
      setComments(Array.isArray(c.items) ? c.items : c);
    } catch (e) {
      setErr(e?.response?.data?.error || "Failed to load memory");
      setMem(null);
    }
  }
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // build absolute URL for media served from backend /uploads
  const base =
    import.meta.env.VITE_API_URL?.replace("/api", "") ||
    "http://localhost:4000";
  const urlFor = (p) => (p ? new URL(p, base).toString() : null);

  // sort events chronologically
  const events = useMemo(
    () =>
      (mem?.events || [])
        .slice()
        .sort((a, b) => new Date(a.date) - new Date(b.date)),
    [mem]
  );

  // handlers
  const handleAddEvent = async (payload) => {
    await createEvent(mem.id, payload);
    await load();
  };

  const handleUpdateMemory = async (patch) => {
    await updateMemory(mem.id, patch);
    await load();
  };

  const handleUpdateEvent = async ({
    id: eventId,
    title,
    date,
    body,
    file,
  }) => {
    const patch = { title, date };
    if (body !== undefined) patch.body = body;
    if (file) patch.file = file;
    await updateEvent(eventId, patch);
    await load();
  };

  const handleDeleteEvent = async () => {
    if (!deletingEventId) return;
    await deleteEvent(deletingEventId);
    setDeletingEventId(null);
    await load();
  };

  const handleDeleteMemory = async () => {
    await deleteMemory(mem.id);
    window.history.back();
  };

  const onLike = async () => {
    try {
      const data = await toggleLike(mem.id);
      setLikeInfo(data); // { liked, likes }
    } catch (_) {}
  };

  const onDeleteComment = async (commentId) => {
    try {
      await deleteComment(commentId);
      setComments((prev) => (prev || []).filter((c) => c.id !== commentId));
    } catch (_) {}
  };

  // UI states
  if (!mem) {
    return (
      <div>
        {err ? (
          <div className="text-sm text-red-400">{err}</div>
        ) : (
          <div className="text-gray-400">Loading…</div>
        )}
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">{mem.title}</h2>
          {mem.description && (
            <p className="text-gray-400 mt-1">{mem.description}</p>
          )}
          <p className="text-xs text-gray-500 mt-1">
            Visibility: {mem.visibility}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setAddOpen(true)}
            className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
          >
            + Add Event
          </button>
          <button
            onClick={() => setEditMemOpen(true)}
            className="px-4 py-2 rounded-lg bg-gray-800 text-gray-200 hover:bg-gray-700"
          >
            Edit Memory
          </button>
          <button
            onClick={() => setConfirmMem(true)}
            className="px-4 py-2 rounded-lg bg-gray-800 text-gray-200 hover:bg-gray-700"
          >
            Delete Memory
          </button>
        </div>
      </div>

      {/* Likes */}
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

      {err && <div className="text-sm text-red-400 mt-4">{err}</div>}

      {/* Timeline */}
      <div className="mt-8 relative">
        <div className="absolute left-4 top-0 bottom-0 w-px bg-gray-800" />
        <ol className="space-y-6">
          {events.map((e) => (
            <li key={e.id} className="relative pl-10">
              <span className="absolute left-3 top-2 h-2 w-2 rounded-full bg-indigo-500 ring-4 ring-gray-950" />
              <div className="flex items-start gap-3">
                <div className="flex-1">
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
                </div>
                <div className="shrink-0 flex flex-col gap-2">
                  <button
                    onClick={() => setEditEvent(e)}
                    className="h-9 px-3 rounded-lg bg-gray-800 text-gray-200 hover:bg-gray-700"
                    title="Edit event"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => setDeletingEventId(e.id)}
                    className="h-9 px-3 rounded-lg bg-gray-800 text-gray-200 hover:bg-gray-700"
                    title="Delete event"
                  >
                    Delete
                  </button>
                </div>
              </div>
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
              const created = await addComment(mem.id, commentText.trim());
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

      {/* Modals */}
      <CreateEventModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSubmit={handleAddEvent}
      />
      <EditMemoryModal
        open={editMemOpen}
        initial={{
          title: mem.title,
          description: mem.description,
          visibility: mem.visibility,
        }}
        onClose={() => setEditMemOpen(false)}
        onSave={handleUpdateMemory}
      />
      <EditEventModal
        open={!!editEvent}
        initial={{
          id: editEvent?.id,
          type: editEvent ? editEvent.type : "TEXT",
          title: editEvent?.title || "",
          body: editEvent?.body || "",
          date: editEvent?.date || "",
        }}
        onClose={() => setEditEvent(null)}
        onSave={handleUpdateEvent}
      />
      <ConfirmModal
        open={confirmMem}
        title="Delete this memory?"
        description={`"${mem.title}" and all its events will be removed.`}
        confirmText="Delete"
        onConfirm={handleDeleteMemory}
        onClose={() => setConfirmMem(false)}
      />
      <ConfirmModal
        open={!!deletingEventId}
        title="Delete this event?"
        confirmText="Delete"
        onConfirm={handleDeleteEvent}
        onClose={() => setDeletingEventId(null)}
      />
    </div>
  );
}
