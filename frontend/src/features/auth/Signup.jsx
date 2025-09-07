import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { signup as signupApi } from "../../services/auth";
import { useAuth } from "./AuthProvider";

export default function Signup() {
  const nav = useNavigate();
  const { applyAuth } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const res = await signupApi(form);
      applyAuth(res);
      nav("/app");
    } catch (e) {
      setErr(e?.response?.data?.error || "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-16 max-w-md">
      <h2 className="text-3xl font-bold text-white">Create your account</h2>
      <p className="text-gray-400 mt-2">Welcome to Flashback.</p>

      <form onSubmit={submit} className="mt-6 space-y-3">
        <input
          className="w-full border border-gray-800 bg-gray-900 text-gray-100 rounded-lg px-3 py-2"
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))}
        />
        <input
          className="w-full border border-gray-800 bg-gray-900 text-gray-100 rounded-lg px-3 py-2"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm((s) => ({ ...s, email: e.target.value }))}
        />
        <input
          className="w-full border border-gray-800 bg-gray-900 text-gray-100 rounded-lg px-3 py-2"
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={(e) => setForm((s) => ({ ...s, password: e.target.value }))}
        />
        {err && <div className="text-sm text-red-400">{err}</div>}
        <button
          disabled={loading}
          className="w-full px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {loading ? "Creating..." : "Sign up"}
        </button>
      </form>

      <p className="text-sm text-gray-400 mt-3">
        Already have an account?{" "}
        <Link to="/auth/login" className="text-indigo-400 hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
