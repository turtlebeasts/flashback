import NavbarMarketing from "./NavbarMarketing";
import Footer from "./Footer";
import { Outlet } from "react-router-dom";

export default function MarketingLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-950 text-gray-100">
      <NavbarMarketing />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
