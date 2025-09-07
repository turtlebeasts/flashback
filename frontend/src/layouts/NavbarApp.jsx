import { Link } from "react-router-dom";
import { useAuth } from "../features/auth/AuthProvider";

export default function NavbarApp() {
  const { logout } = useAuth();
  return (
    <header className="sticky top-0 z-40 bg-gray-900/80 backdrop-blur border-b border-gray-800">
      <nav className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/app" className="text-2xl font-extrabold tracking-tight">
          <span className="text-indigo-400">Flash</span>
          <span className="text-white">back</span>
        </Link>
        <div className="flex items-center gap-2">
          <Link
            className="px-3 py-2 rounded-lg text-gray-200 hover:bg-gray-800"
            to="/app"
          >
            Feed
          </Link>
          <Link
            className="px-3 py-2 rounded-lg text-gray-200 hover:bg-gray-800"
            to="/app/memories"
          >
            Memories
          </Link>
          <Link
            className="px-3 py-2 rounded-lg text-gray-200 hover:bg-gray-800"
            to="/app/profile"
          >
            Profile
          </Link>
          <button
            onClick={logout}
            className="px-3 py-2 rounded-lg bg-gray-800 text-gray-100 hover:bg-gray-700"
          >
            Logout
          </button>
        </div>
      </nav>
    </header>
  );
}
