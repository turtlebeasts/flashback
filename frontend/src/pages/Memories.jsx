import { useEffect, useState } from "react";
import MemoryList from "../features/memories/MemoryList";
import CreateMemoryModal from "../features/memories/CreateMemoryModal";
import { listMemories, createMemory } from "../services/memories";

export default function Memories() {
  const [items, setItems] = useState(null);
  const [open, setOpen] = useState(false);
  const [err, setErr] = useState("");

  async function load() {
    try {
      setErr("");
      const data = await listMemories();
      setItems(data);
    } catch (e) {
      setErr(e?.response?.data?.error || "Failed to load memories");
      setItems([]);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async ({ title, description }) => {
    try {
      await createMemory({ title, description });
      await load();
    } catch (e) {
      setErr(e?.response?.data?.error || "Failed to create memory");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-white">Your Memories</h2>
        <button
          onClick={() => setOpen(true)}
          className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
        >
          + New Memory
        </button>
      </div>
      {err && <div className="text-sm text-red-400 mb-4">{err}</div>}
      {items === null ? (
        <div className="text-gray-400">Loading…</div>
      ) : (
        <MemoryList items={items} />
      )}
      <CreateMemoryModal
        open={open}
        onClose={() => setOpen(false)}
        onCreate={handleCreate}
      />
    </div>
  );
}
