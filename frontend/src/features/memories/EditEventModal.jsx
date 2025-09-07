import { useEffect, useState } from "react";

export default function EditEventModal({ open, initial, onClose, onSave }) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [body, setBody] = useState(""); // used for TEXT
  const [file, setFile] = useState(null); // used for IMAGE/VIDEO replace
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  // type is fixed (TEXT/IMAGE/VIDEO); we don't change it here to keep it simple
  const type = initial?.type;

  useEffect(() => {
    if (open && initial) {
      setTitle(initial.title || "");
      setDate(initial.date ? initial.date.slice(0, 10) : "");
      setBody(initial.body || "");
      setFile(null);
      setErr("");
      setSaving(false);
    }
  }, [open, initial]);

  if (!open) return null;

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErr("");
    try {
      await onSave({
        id: initial.id,
        title,
        date,
        ...(type === "TEXT" ? { body } : {}),
        file,
      });
      onClose();
    } catch (e) {
      setErr(e?.response?.data?.error || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <form
        onSubmit={submit}
        className="relative w-full max-w-lg rounded-2xl border border-gray-800 bg-gray-900 p-6 space-y-3"
      >
        <h3 className="text-xl font-semibold text-white">Edit Event</h3>

        <div className="grid grid-cols-2 gap-3">
          <input
            className="rounded-lg border border-gray-800 bg-gray-950 text-gray-100 px-3 py-2"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            disabled={saving}
          />
          <input
            type="date"
            className="rounded-lg border border-gray-800 bg-gray-950 text-gray-100 px-3 py-2"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
            disabled={saving}
          />
        </div>

        {type === "TEXT" ? (
          <textarea
            rows={4}
            className="w-full rounded-lg border border-gray-800 bg-gray-950 text-gray-100 px-3 py-2"
            placeholder="Body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            disabled={saving}
          />
        ) : (
          <>
            <div className="text-sm text-gray-400">
              Current media will stay unless you upload a new file.
            </div>
            <input
              type="file"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              accept={type === "IMAGE" ? "image/*" : "video/*"}
              disabled={saving}
              className="w-full text-sm text-gray-300 file:mr-3 file:px-3 file:py-2 file:rounded-lg file:border-0 file:bg-gray-800 file:text-gray-200"
            />
          </>
        )}

        {err && <div className="text-sm text-red-400">{err}</div>}
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-gray-800 text-gray-200 hover:bg-gray-700"
            disabled={saving}
          >
            Cancel
          </button>
          <button
            className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60"
            disabled={saving}
          >
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
}
