import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <nav className="bg-primary text-white px-6 py-3 flex justify-between">
      <h1 className="font-bold text-lg">LadakhConnect 🏔️</h1>

      <div className="space-x-4">
        <Link to="/">Home</Link>
        <Link to="/ai-guide">AI Guide 🤖</Link>

        {/* TOURIST */}
        {user?.role === "user" && (
          <>
            <Link to="/explore">Explore</Link>
            <Link to="/my-bookings">My Bookings</Link>
          </>
        )}

        {/* BUSINESS */}
        {user?.role === "business" && (
          <Link to="/dashboard">Dashboard</Link>
        )}

        {/* ADMIN */}
        {user?.role === "admin" && (
          <Link to="/admin">Admin</Link>
        )}

        {user && (
          <button
            onClick={logout}
            className="bg-yellow-400 text-black px-3 py-1 rounded"
          >
            Logout
          </button>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
