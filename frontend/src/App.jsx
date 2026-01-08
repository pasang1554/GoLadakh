import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Explore from "./pages/Explore";
import Booking from "./pages/Booking";
import MyBookings from "./pages/MyBookings";
import BusinessDashboard from "./pages/BusinessDashboard";
import AdminPanel from "./pages/AdminPanel";

import ProtectedRoute from "./routes/ProtectedRoute";
import AiAssistant from "./pages/AiAssistant";

const App = () => {
  return (
    <>
      {/* Top Navigation */}
      <Navbar />

      {/* App Routes */}
      <Routes>
        {/* Public Pages */}
        <Route path="/" element={<Home />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/ai-guide" element={<AiAssistant />} />

        {/* User (Tourist) */}
        <Route
          path="/book/:id"
          element={
            <ProtectedRoute roles={["user"]}>
              <Booking />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-bookings"
          element={
            <ProtectedRoute roles={["user"]}>
              <MyBookings />
            </ProtectedRoute>
          }
        />

        {/* ✅ Business Dashboard — BUSINESS ONLY */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute roles={["business"]}>
              <BusinessDashboard />
            </ProtectedRoute>
          }
        />

        {/* Admin Panel — ADMIN ONLY */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute roles={["admin"]}>
              <AdminPanel />
            </ProtectedRoute>
          }
        />
      </Routes>
    </>
  );
};

export default App;
