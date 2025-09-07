export default function EventCard({ event }) {
  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900 p-4">
      <div className="text-xs text-gray-400">
        {new Date(event.date).toDateString()}
      </div>
      <div className="mt-1 text-white font-medium">{event.title}</div>

      {event.type === "text" && (
        <p className="mt-2 text-gray-300 whitespace-pre-wrap">
          {event.content}
        </p>
      )}

      {event.type === "image" && (
        <img
          src={event.url}
          alt={event.title}
          className="mt-3 rounded-lg border border-gray-800"
        />
      )}

      {event.type === "video" && (
        <video controls className="mt-3 rounded-lg border border-gray-800">
          <source src={event.url} />
        </video>
      )}
    </div>
  );
}
