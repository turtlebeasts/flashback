import { useEffect, useState } from "react";

export default function EditMemoryModal({ open, initial, onClose, onSave }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState("PRIVATE");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (open && initial) {
      setTitle(initial.title || "");
      setDescription(initial.description || "");
      setVisibility(initial.visibility || "PRIVATE");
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
      await onSave({ title, description, visibility });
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
        <h3 className="text-xl font-semibold text-white">Edit Memory</h3>
        <input
          className="w-full rounded-lg border border-gray-800 bg-gray-950 text-gray-100 px-3 py-2"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          disabled={saving}
        />
        <textarea
          rows={4}
          className="w-full rounded-lg border border-gray-800 bg-gray-950 text-gray-100 px-3 py-2"
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          disabled={saving}
        />
        <div className="flex gap-3">
          <label className="text-sm text-gray-300 pt-2">Visibility</label>
          <select
            className="rounded-lg border border-gray-800 bg-gray-950 text-gray-100 px-3 py-2"
            value={visibility}
            onChange={(e) => setVisibility(e.target.value)}
            disabled={saving}
          >
            <option value="PRIVATE">PRIVATE</option>
            <option value="PUBLIC">PUBLIC</option>
          </select>
        </div>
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
