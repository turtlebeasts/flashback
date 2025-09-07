import { Outlet } from "react-router-dom";
import NavbarApp from "./NavbarApp";

export default function AppLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-950 text-gray-100">
      <NavbarApp />
      <main className="w-full max-w-md lg:max-w-3xl mx-auto pt-5">
        <Outlet />
      </main>
    </div>
  );
}
