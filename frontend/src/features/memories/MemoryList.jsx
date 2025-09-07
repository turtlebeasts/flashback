import MemoryCard from "./MemoryCard";

export default function MemoryList({ items }) {
  if (!items?.length) {
    return (
      <div className="rounded-2xl border border-gray-800 bg-gray-900 p-8 text-center text-gray-400">
        No memories yet. Create your first one!
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
      {items.map((m) => (
        <MemoryCard key={m.id} memory={m} />
      ))}
    </div>
  );
}
