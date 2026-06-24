import { Outlet } from "react-router-dom";
import Navbar from "@/components/Navbar";

function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-slate-200 bg-white py-4 text-center text-sm text-slate-500">
        &copy; {new Date().getFullYear()} AuthApp. All rights reserved.
      </footer>
    </div>
  );
}

export default MainLayout;
