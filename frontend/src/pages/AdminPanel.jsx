import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import {
  LayoutDashboard,
  Users,
  Store,
  Calendar,
  CheckCircle,
  XCircle,
  Trash2,
  Menu,
  X,
  MapPin,
  DollarSign
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from "recharts";

const AdminPanel = () => {
  const { user, login } = useAuth(); // Get user and login from context (login used to update state)
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [businesses, setBusinesses] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null); // Add error state

  // Profile Edit State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileFormData, setProfileFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  useEffect(() => {
    if (user) {
      setProfileFormData({
        name: user.name,
        email: user.email,
        password: "",
      });
    }
  }, [user]);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put("/users/profile", profileFormData);
      // Update local storage and context
      localStorage.setItem("userInfo", JSON.stringify(data));
      // We can't directly set user in context if it doesn't expose a setter, 
      // but 'login' usually updates it. OR we can reload.
      // Ideally AuthContext should export 'setUser' or 'updateUser'. 
      // Checking AuthContext.jsx: 'login' calls 'setUser(data)'. 
      // So we can simulate a "re-login" or just adding a method would be cleaner,
      // but for now, since 'login' sets the user, we can try to use it if it doesn't do a network call?
      // Wait, 'login' does a network call.
      // Let's just alert for now and reload, or rely on the user finding a way.
      // Actually, looking at AuthContext again in my memory...
      // It has `setUser(data)`. I should probably reload the page or use a prop if available.
      // Re-reading confirm: 'login' does POST. 
      // I'll just reload the page for simplicity as the plan didn't specify changing AuthContext.
      alert("Profile updated successfully!");
      window.location.reload();
    } catch (error) {
      alert(error.response?.data?.message || "Error updating profile");
    }
  };

  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042"];

  // Fetch Data
  const fetchAllData = async () => {
    try {
      setLoading(true);
      const [statsRes, usersRes, businessRes, bookingsRes] = await Promise.all([
        api.get("/users/stats"),
        api.get("/users"),
        api.get("/business/all"),
        api.get("/bookings/all")
      ]);

      setStats(statsRes.data);
      setUsers(usersRes.data);
      setBusinesses(businessRes.data);
      setBookings(bookingsRes.data);
      setBusinesses(businessRes.data);
      setBookings(bookingsRes.data);
    } catch (error) {
      console.error("Error fetching admin data:", error);
      setError(error.response?.data?.message || "Failed to load admin data. ensure you are logged in as admin.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // Handlers
  const approveBusiness = async (id) => {
    if (!window.confirm("Approve this business?")) return;
    try {
      await api.put(`/business/approve/${id}`);
      fetchAllData();
      alert("Business Approved ✅");
    } catch (error) {
      alert("Error approving business");
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Are you sure? This cannot be undone.")) return;
    try {
      await api.delete(`/users/${id}`);
      fetchAllData();
    } catch (error) {
      alert("Error deleting user");
    }
  };

  // Components
  const SidebarItem = ({ id, icon: Icon, label }) => (
    <button
      onClick={() => {
        setActiveTab(id);
        setIsSidebarOpen(false);
      }}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === id
        ? "bg-blue-600 text-white"
        : "text-gray-300 hover:bg-gray-800"
        }`}
    >
      <Icon size={20} />
      <span>{label}</span>
    </button>
  );

  const StatCard = ({ title, value, icon: Icon, color }) => (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
      <div>
        <p className="text-gray-500 text-sm">{title}</p>
        <h3 className="text-2xl font-bold mt-1">{value}</h3>
      </div>
      <div className={`p-3 rounded-full ${color}`}>
        <Icon size={24} className="text-white" />
      </div>
    </div>
  );

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-500">
        Loading Admin Dashboard...
      </div>
    );

  return (
    <div className="flex h-screen bg-gray-50 font-inter">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed md:relative z-30 w-64 h-full bg-gray-900 text-white p-6 transition-transform duration-300 ${isSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
          }`}
      >
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-xl font-bold text-blue-400">Admin Panel 🛡️</h1>
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="md:hidden text-gray-400"
          >
            <X size={24} />
          </button>
        </div>

        <nav className="space-y-2">
          <SidebarItem id="dashboard" icon={LayoutDashboard} label="Overview" />
          <SidebarItem id="users" icon={Users} label="Manage Users" />
          <SidebarItem id="businesses" icon={Store} label="Businesses" />
          <SidebarItem id="bookings" icon={Calendar} label="Bookings" />
          <SidebarItem id="profile" icon={Users} label="Profile" />
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto w-full">
        {/* Header */}
        <header className="bg-white h-16 border-b flex items-center justify-between px-6 sticky top-0 z-10">
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="md:hidden text-gray-600"
          >
            <Menu size={24} />
          </button>
          <div className="font-semibold text-gray-700 capitalize">
            {activeTab}
          </div>
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm">
              A
            </div>
          </div>
        </header>

        <div className="p-6">
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
              <strong className="font-bold">Error: </strong>
              <span className="block sm:inline">{error}</span>
            </div>
          )}

          {/* DASHBOARD VIEW */}
          {activeTab === "dashboard" && stats && (
            <div className="space-y-6">
              {/* Stats Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                  title="Total Users"
                  value={stats.totalUsers}
                  icon={Users}
                  color="bg-blue-500"
                />
                <StatCard
                  title="Total Businesses"
                  value={stats.totalBusinesses}
                  icon={Store}
                  color="bg-purple-500"
                />
                <StatCard
                  title="Total Bookings"
                  value={stats.totalBookings}
                  icon={Calendar}
                  color="bg-orange-500"
                />
                <StatCard
                  title="Revenue (Est.)"
                  value={`₹${stats.totalRevenue}`}
                  icon={DollarSign}
                  color="bg-green-500"
                />
              </div>

              {/* Charts Row */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Growth Chart */}
                <div className="bg-white p-6 rounded-xl shadow-sm border">
                  <h3 className="font-bold text-gray-700 mb-4">
                    Platform Growth 📈
                  </h3>
                  <div style={{ height: "300px", width: "100%" }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={stats.monthlyGrowth}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar
                          dataKey="users"
                          fill="#8884d8"
                          name="Users"
                        />
                        <Bar
                          dataKey="businesses"
                          fill="#82ca9d"
                          name="Businesses"
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* User Distribution Chart */}
                <div className="bg-white p-6 rounded-xl shadow-sm border">
                  <h3 className="font-bold text-gray-700 mb-4">
                    User Distribution 👥
                  </h3>
                  <div style={{ height: "300px", width: "100%" }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={stats.userDistribution}
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                          nameKey="name"
                          label
                        >
                          {stats.userDistribution.map((entry, index) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={COLORS[index % COLORS.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* USERS VIEW */}
          {activeTab === "users" && (
            <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-gray-600">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="p-4 font-semibold">Name</th>
                      <th className="p-4 font-semibold">Email</th>
                      <th className="p-4 font-semibold">Role</th>
                      <th className="p-4 font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {users.map((user) => (
                      <tr key={user._id} className="hover:bg-gray-50">
                        <td className="p-4 font-medium text-gray-900">
                          {user.name}
                        </td>
                        <td className="p-4">{user.email}</td>
                        <td className="p-4">
                          <span
                            className={`px-2 py-1 rounded-full text-xs ${user.role === "admin"
                              ? "bg-purple-100 text-purple-700"
                              : user.role === "business"
                                ? "bg-orange-100 text-orange-700"
                                : "bg-blue-100 text-blue-700"
                              }`}
                          >
                            {user.role}
                          </span>
                        </td>
                        <td className="p-4">
                          {user.role !== "admin" && (
                            <button
                              onClick={() => deleteUser(user._id)}
                              className="text-red-500 hover:text-red-700"
                              title="Delete User"
                            >
                              <Trash2 size={18} />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* BUSINESSES VIEW */}
          {activeTab === "businesses" && (
            <div className="space-y-4">
              {businesses.map((business) => (
                <div
                  key={business._id}
                  className="bg-white p-6 rounded-xl shadow-sm border flex flex-col md:flex-row justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-3">
                      <h3 className="font-bold text-gray-900 text-lg">
                        {business.title}
                      </h3>
                      {!business.approved ? (
                        <span className="bg-red-100 text-red-600 text-xs px-2 py-1 rounded-full flex items-center gap-1">
                          <XCircle size={12} /> Pending Review
                        </span>
                      ) : (
                        <span className="bg-green-100 text-green-600 text-xs px-2 py-1 rounded-full flex items-center gap-1">
                          <CheckCircle size={12} /> Live
                        </span>
                      )}
                    </div>
                    <p className="text-gray-500 text-sm mt-1 flex items-center gap-1">
                      <MapPin size={14} /> {business.location} • {business.type}
                    </p>
                    <p className="text-sm mt-2 font-medium text-gray-700">
                      Owner: {business.ownerId?.email || "Unknown"}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {!business.approved && (
                      <button
                        onClick={() => approveBusiness(business._id)}
                        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm"
                      >
                        Approve Listing
                      </button>
                    )}
                    <button className="border border-gray-300 text-gray-600 px-4 py-2 rounded-lg text-sm hover:bg-gray-50">
                      View Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* BOOKINGS VIEW */}
          {activeTab === "bookings" && (
            <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-gray-600">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="p-4 font-semibold">User</th>
                      <th className="p-4 font-semibold">Business</th>
                      <th className="p-4 font-semibold">Date</th>
                      <th className="p-4 font-semibold">Status</th>
                      <th className="p-4 font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {bookings.map((booking) => (
                      <tr key={booking._id} className="hover:bg-gray-50">
                        <td className="p-4">
                          <p className="font-medium text-gray-900">
                            {booking.userId?.name || "Unknown"}
                          </p>
                          <p className="text-xs text-gray-400">
                            {booking.userId?.email}
                          </p>
                        </td>
                        <td className="p-4">
                          <p className="font-medium text-gray-900">
                            {booking.businessId?.title || "Deleted"}
                          </p>
                          <p className="text-xs text-gray-400">
                            {booking.businessId?.location}
                          </p>
                        </td>
                        <td className="p-4">
                          {new Date(booking.date).toLocaleDateString()}
                        </td>
                        <td className="p-4">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-semibold ${booking.status === "confirmed"
                              ? "bg-green-100 text-green-700"
                              : booking.status === "cancelled"
                                ? "bg-red-100 text-red-700"
                                : "bg-yellow-100 text-yellow-700"
                              }`}
                          >
                            {booking.status}
                          </span>
                        </td>
                        <td className="p-4">
                          {booking.status !== "cancelled" && (
                            <button
                              onClick={async () => {
                                if (!window.confirm("Cancel this booking?")) return;
                                try {
                                  await api.put(`/bookings/admin/${booking._id}`, { status: "cancelled" });
                                  fetchAllData();
                                } catch (error) {
                                  alert("Error cancelling booking");
                                }
                              }}
                              className="text-red-500 hover:text-red-700 font-medium text-xs border border-red-200 px-3 py-1 rounded hover:bg-red-50"
                            >
                              Cancel
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* PROFILE VIEW */}
        {activeTab === "profile" && (
          <div className="max-w-xl mx-auto bg-white p-8 rounded-xl shadow-sm border mt-10">
            <div className="text-center mb-6">
              <div className="w-24 h-24 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-4xl font-bold mx-auto mb-4">
                {user?.name?.charAt(0).toUpperCase() || "A"}
              </div>
              <h2 className="text-2xl font-bold text-gray-800">Admin Profile</h2>
              <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-xs font-bold uppercase mt-2 inline-block">
                {user?.role || "Admin"}
              </span>
            </div>

            {isEditingProfile ? (
              <form onSubmit={handleProfileUpdate} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Full Name</label>
                  <input
                    type="text"
                    value={profileFormData.name}
                    onChange={(e) =>
                      setProfileFormData({ ...profileFormData, name: e.target.value })
                    }
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Email Address</label>
                  <input
                    type="email"
                    value={profileFormData.email}
                    onChange={(e) =>
                      setProfileFormData({ ...profileFormData, email: e.target.value })
                    }
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">New Password (leave blank to keep)</label>
                  <input
                    type="password"
                    value={profileFormData.password}
                    onChange={(e) =>
                      setProfileFormData({ ...profileFormData, password: e.target.value })
                    }
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2"
                  />
                </div>
                <div className="flex gap-4 mt-6">
                  <button
                    type="submit"
                    className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition-colors"
                  >
                    Save Changes
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditingProfile(false)}
                    className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              // View Mode
              <div className="space-y-4">
                <div className="bg-gray-50 p-4 rounded-lg flex items-center justify-between">
                  <span className="text-gray-500 text-sm">Full Name</span>
                  <span className="font-semibold text-gray-900">{user?.name}</span>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg flex items-center justify-between">
                  <span className="text-gray-500 text-sm">Email Address</span>
                  <span className="font-semibold text-gray-900">{user?.email}</span>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg flex items-center justify-between">
                  <span className="text-gray-500 text-sm">Role Access</span>
                  <span className="font-semibold text-gray-900">Full Control</span>
                </div>
                <div className="mt-8 pt-6 border-t">
                  <button
                    onClick={() => setIsEditingProfile(true)}
                    className="w-full bg-gray-900 text-white py-2 rounded-lg hover:bg-black transition-colors"
                  >
                    Edit Profile
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main >
    </div >
  );
};

export default AdminPanel;
