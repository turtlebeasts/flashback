import { useEffect } from "react";

export default function CreateMemoryModal({ open, onClose, onCreate }) {
  useEffect(() => {
    const onEsc = (e) => e.key === "Escape" && onClose();
    if (open) window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [open, onClose]);

  if (!open) return null;

  const submit = (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    onCreate({
      title: data.title?.trim(),
      description: data.description?.trim(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative w-full max-w-lg rounded-2xl border border-gray-800 bg-gray-900 p-6">
        <h3 className="text-xl font-semibold text-white">Create Memory</h3>
        <form onSubmit={submit} className="mt-4 space-y-3">
          <input
            name="title"
            placeholder="Title (e.g., College Days)"
            required
            className="w-full rounded-lg border border-gray-800 bg-gray-950 text-gray-100 px-3 py-2 placeholder:text-gray-500"
          />
          <textarea
            name="description"
            rows={4}
            placeholder="Short description"
            className="w-full rounded-lg border border-gray-800 bg-gray-950 text-gray-100 px-3 py-2 placeholder:text-gray-500"
          />
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-gray-800 text-gray-200 hover:bg-gray-700"
            >
              Cancel
            </button>
            <button className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700">
              Create
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
