import { NavLink, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAppDispatch } from "@/hooks/useAppDispatch";
import { useAppSelector } from "@/hooks/useAppSelector";
import { logout } from "@/features/auth/authSlice";
import api from "@/services/axios";

function Navbar() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // Proceed with client-side logout even if the API call fails
    } finally {
      dispatch(logout());
      toast.success("Logged out successfully");
      navigate("/login");
    }
  };

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `transition ${isActive ? "font-semibold text-indigo-600" : "text-slate-600 hover:text-indigo-600"}`;

  return (
    <nav className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6 shadow-sm">
      <NavLink to="/" className="text-xl font-bold text-indigo-600">
        AuthApp
      </NavLink>

      <div className="flex items-center gap-6">
        {isAuthenticated && user ? (
          <>
            <span className="text-sm text-slate-600">
              Hello, <span className="font-medium text-slate-800">{user.name}</span>
            </span>
            <NavLink to="/dashboard" className={linkClass}>
              Dashboard
            </NavLink>
            <NavLink to="/profile" className={linkClass}>
              Profile
            </NavLink>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="text-red-500 transition hover:text-red-700"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login" className={linkClass}>
              Login
            </NavLink>
            <NavLink to="/register" className={linkClass}>
              Register
            </NavLink>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
