import { useEffect, useState } from "react";
import { getMe, uploadAvatar } from "../services/profile";

export default function Profile() {
  const [me, setMe] = useState(null);
  const [err, setErr] = useState("");
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    (async () => {
      try {
        setErr("");
        setMe(await getMe());
      } catch (e) {
        setErr(e?.response?.data?.error || "Failed to load profile");
      }
    })();
  }, []);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const updated = await uploadAvatar(file, (p) => setProgress(p));
      setMe((prev) => ({ ...prev, avatar: updated.avatar }));
    } catch (e) {
      setErr(e?.response?.data?.error || "Upload failed");
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  if (err) return <div className="text-red-400">{err}</div>;
  if (!me) return <div className="text-gray-400">Loading profile…</div>;

  const base =
    import.meta.env.VITE_API_URL?.replace("/api", "") ||
    "http://localhost:4000";
  const avatarUrl = me.avatar ? new URL(me.avatar, base).toString() : null;

  return (
    <div className="max-w-md mx-auto">
      <div className="rounded-2xl border border-gray-800 bg-gray-900 p-6 text-center">
        <div className="relative inline-block">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt="Avatar"
              className="w-24 h-24 rounded-full object-cover border-4 border-gray-800"
            />
          ) : (
            <div className="w-24 h-24 rounded-full bg-gray-800 flex items-center justify-center text-gray-400 text-2xl">
              {me.name[0]}
            </div>
          )}
          <label className="absolute bottom-0 right-0 bg-indigo-600 text-white text-xs px-2 py-1 rounded cursor-pointer hover:bg-indigo-700">
            {uploading ? `${progress}%` : "Edit"}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleUpload}
              disabled={uploading}
            />
          </label>
        </div>

        <h2 className="mt-4 text-2xl font-bold text-white">{me.name}</h2>
        <p className="text-gray-400">{me.email}</p>
        <p className="text-xs text-gray-500 mt-1">
          Joined {new Date(me.createdAt).toLocaleDateString()}
        </p>

        <div className="mt-4 flex justify-center gap-6 text-sm text-gray-300">
          <span>{me._count?.memories ?? 0} Memories</span>
          <span>{me._count?.likes ?? 0} Likes</span>
          <span>{me._count?.comments ?? 0} Comments</span>
        </div>
      </div>
    </div>
  );
}
