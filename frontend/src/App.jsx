import { Routes, Route } from "react-router-dom";
import MarketingLayout from "./layouts/MarketingLayout";
import AppLayout from "./layouts/AppLayout";

// Public pages
import Landing from "./pages/Landing";
import Login from "./features/auth/Login";
import Signup from "./features/auth/Signup";
import Explore from "./pages/Explore"; // ← add
import PublicMemory from "./pages/PublicMemories";

// App (protected)
import AppHome from "./pages/AppHome";
import Profile from "./pages/Profile";
import ProtectedRoute from "./features/auth/ProtectedRoute";
import Memories from "./pages/Memories";
import MemoryDetail from "./pages/MemoryDetail";
import PublicUser from "./pages/PublicUser";

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route element={<MarketingLayout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/explore" element={<Explore />} /> {/* ← add */}
        <Route path="/auth/login" element={<Login />} />
        <Route path="/auth/signup" element={<Signup />} />
      </Route>

      {/* Protected */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/app" element={<AppHome />} />
          <Route path="/app/m/:id" element={<PublicMemory />} /> {/* ← add */}
          <Route path="/app/memories" element={<Memories />} />
          <Route path="/app/memories/:id" element={<MemoryDetail />} />
          <Route path="/app/profile" element={<Profile />} />
          <Route path="/u/:id" element={<PublicUser />} />
        </Route>
      </Route>
    </Routes>
  );
}
