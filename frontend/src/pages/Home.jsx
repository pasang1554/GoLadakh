import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Home = () => {
  const { user } = useAuth();

  return (
    <div
      className="min-h-screen bg-cover bg-center flex items-center justify-center relative"
      style={{ backgroundImage: "url('https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?q=80&w=2070&auto=format&fit=crop')" }} // Ladakh Mountains
    >
      {/* Dark Overlay for readability */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"></div>

      <div className="text-center max-w-3xl px-4 relative z-10 text-white">

        <h1 className="text-5xl md:text-7xl font-bold mb-6 animate-fade-in-down drop-shadow-lg">
          Discover Ladakh 
        </h1>

        {/* BEFORE LOGIN */}
        {!user ? (
          <>
            <p className="text-xl md:text-2xl mb-8 font-light drop-shadow-md animate-fade-in-up">
              Book authentic homestays, local guides, taxis, and support
              Ladakhi businesses — all in one platform.
            </p>

            <div className="flex justify-center gap-6 animate-fade-in-up animation-delay-200">
              <Link
                to="/register"
                className="bg-accent hover:bg-yellow-400 text-black px-8 py-3 rounded-full font-bold transition-all transform hover:scale-105 shadow-xl"
              >
                Get Started
              </Link>

              <Link
                to="/login"
                className="border-2 border-white hover:bg-white hover:text-black px-8 py-3 rounded-full font-bold transition-all transform hover:scale-105 backdrop-blur-sm"
              >
                Login
              </Link>
            </div>
          </>
        ) : (
          /* AFTER LOGIN */
          <>
            <p className="text-2xl mb-8 font-light">
              Welcome back, <span className="font-semibold text-accent">{user.name}</span> 👋
            </p>

            <div className="flex justify-center gap-4 flex-wrap">
              {user.role === "business" && (
                <Link
                  to="/dashboard"
                  className="bg-accent text-black px-8 py-3 rounded-full font-bold hover:bg-yellow-400 transition-all"
                >
                  Go to Dashboard
                </Link>
              )}

              {user.role === "admin" && (
                <Link
                  to="/admin"
                  className="bg-accent text-black px-8 py-3 rounded-full font-bold hover:bg-yellow-400 transition-all"
                >
                  Go to Admin Panel
                </Link>
              )}

              {user.role === "user" && (
                <Link
                  to="/explore"
                  className="bg-white text-primary px-8 py-3 rounded-full font-bold hover:bg-gray-100 transition-all shadow-lg"
                >
                  Explore Services
                </Link>
              )}
            </div>
          </>
        )}

      </div>
    </div>
  );
};

export default Home;
