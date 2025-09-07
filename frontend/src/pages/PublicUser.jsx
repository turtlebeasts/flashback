import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getPublicUser } from "../services/public";

export default function PublicUser() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    (async () => {
      try {
        setErr("");
        setUser(await getPublicUser(id));
      } catch (e) {
        setErr(e?.response?.data?.error || "Failed to load user");
      }
    })();
  }, [id]);

  const base =
    import.meta.env.VITE_API_URL?.replace("/api", "") ||
    "http://localhost:4000";
  const avatarUrl = user?.avatar ? new URL(user.avatar, base).toString() : null;

  if (err) return <div className="text-red-400">{err}</div>;
  if (!user) return <div className="text-gray-400">Loading…</div>;

  return (
    <div className="max-w-4xl mx-auto">
      {/* Profile card */}
      <div className="rounded-2xl border border-gray-800 bg-gray-900 p-6 text-center">
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt="avatar"
            className="w-24 h-24 rounded-full mx-auto object-cover"
          />
        ) : (
          <div className="w-24 h-24 rounded-full bg-gray-800 mx-auto flex items-center justify-center text-gray-400 text-2xl">
            {user.name[0]}
          </div>
        )}
        <h2 className="mt-4 text-2xl font-bold text-white">{user.name}</h2>
        <p className="text-xs text-gray-500">
          Joined {new Date(user.createdAt).toLocaleDateString()}
        </p>
      </div>

      {/* Memories grid */}
      <div className="mt-10">
        <h3 className="text-lg font-semibold text-white">
          {user.name}&apos;s Public Memories
        </h3>

        {user.memories.length === 0 ? (
          <p className="text-gray-400 mt-3">No public memories yet.</p>
        ) : (
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {user.memories.map((m) => {
              // Try to find a preview image (first event with mediaPath)
              const mediaEvent = m.events?.find(
                (e) => e.mediaPath && e.type === "IMAGE"
              );
              const thumbUrl = mediaEvent
                ? new URL(mediaEvent.mediaPath, base).toString()
                : null;

              return (
                <Link
                  key={m.id}
                  to={`/app/m/${m.id}`}
                  className="relative group aspect-square overflow-hidden rounded-md border border-gray-800 bg-gray-900"
                >
                  {thumbUrl ? (
                    <img
                      src={thumbUrl}
                      alt={m.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-gray-400 text-sm p-2 text-center">
                      {m.title}
                    </div>
                  )}
                  {/* Overlay */}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-xs text-gray-200">
                    {m._count.events} events • {m._count.likes} likes
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
