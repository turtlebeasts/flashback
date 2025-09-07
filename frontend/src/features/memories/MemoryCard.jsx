import { Link } from "react-router-dom";

export default function MemoryCard({ memory, onDelete }) {
  return (
    <div className="rounded-2xl border border-gray-800 bg-gray-900/80 p-5 group">
      <Link to={`/app/memories/${memory.id}`} className="block">
        <div className="h-36 rounded-xl bg-gradient-to-br from-indigo-900 to-purple-900 mb-4" />
        <h3 className="text-lg font-semibold text-white">{memory.title}</h3>
        <p className="text-sm text-gray-400 mt-1 line-clamp-2">
          {memory.description}
        </p>
        <div className="mt-3 text-xs text-gray-500 flex items-center gap-3">
          <span>{memory.eventsCount ?? 0} events</span>
          <span>•</span>
          <span>{memory.likesCount ?? 0} likes</span>
          <span>•</span>
          <span>{memory.commentsCount ?? 0} comments</span>
        </div>
      </Link>

      {onDelete && (
        <button
          onClick={() => onDelete(memory)}
          className="mt-3 px-3 py-2 rounded-lg bg-gray-800 text-gray-200 hover:bg-gray-700"
        >
          Delete
        </button>
      )}
    </div>
  );
}
