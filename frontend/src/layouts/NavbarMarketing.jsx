import { Link } from "react-router-dom";

export default function NavbarMarketing() {
  return (
    <header className="sticky top-0 z-40 bg-gray-900/80 backdrop-blur border-b border-gray-800">
      <nav className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="text-2xl font-extrabold tracking-tight">
          <span className="text-indigo-400">Flash</span>
          <span className="text-white">back</span>
        </Link>
        <div className="flex items-center gap-2">
          <Link
            className="px-3 py-2 rounded-lg text-gray-200 hover:bg-gray-800"
            to="/auth/login"
          >
            Log in
          </Link>
          <Link
            className="px-3 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
            to="/auth/signup"
          >
            Sign up
          </Link>
        </div>
      </nav>
    </header>
  );
}
