import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import {
  LayoutDashboard,
  PlusCircle,
  List,
  Calendar,
  DollarSign,
  MapPin,
  Image as ImageIcon,
  Menu,
  X,
  Loader,
  MessageSquare,
  Settings,
  Trash2,
  CheckCircle,
  AlertCircle
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";

const BusinessDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Data States
  const [stats, setStats] = useState(null);
  const [businesses, setBusinesses] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState(null);

  // Form State
  const [form, setForm] = useState({
    title: "",
    type: "homestay",
    location: "",
    price: "", // Base price
    description: "",
    contactInfo: { phone: "", email: "", website: "" },
    amenities: "",
    images: [],
    packages: [], // Array of { name, price, capacity, description }
    policy: { cancellation: "", pricing: "" },
    settings: { isOpen: true, notifications: true }
  });

  // Package Form State
  const [pkgForm, setPkgForm] = useState({ name: "", price: "", capacity: "", description: "" });
  const [uploading, setUploading] = useState(false);

  // 🔐 Role Check
  if (!user || user.role !== "business") {
    return <div className="p-6">Access Denied</div>;
  }

  // Fetch Data
  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, businessRes, bookingsRes] = await Promise.all([
        api.get("/business/stats"),
        api.get("/business/my"),
        api.get("/bookings/business")
      ]);
      setStats(statsRes.data);
      setBusinesses(businessRes.data);
      setBookings(bookingsRes.data);

      // Fetch reviews for the first business if exists
      if (businessRes.data.length > 0) {
        const reviewsRes = await api.get(`/reviews/${businessRes.data[0]._id}`);
        setReviews(reviewsRes.data);
      }
    } catch (error) {
      console.error("Error fetching business data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Handlers
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("image", file);
    setUploading(true);

    try {
      const { data } = await api.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setForm(prev => ({ ...prev, images: [...prev.images, data] }));
    } catch (error) {
      alert("Image upload failed");
    } finally {
      setUploading(false);
    }
  };

  const addPackage = () => {
    if (!pkgForm.name || !pkgForm.price) return alert("Package name and price required");
    setForm(prev => ({ ...prev, packages: [...prev.packages, pkgForm] }));
    setPkgForm({ name: "", price: "", capacity: "", description: "" });
  };

  const removePackage = (index) => {
    setForm(prev => ({
      ...prev,
      packages: prev.packages.filter((_, i) => i !== index)
    }));
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    try {
      const amenitiesArray = form.amenities.split(",").map(i => i.trim());
      await api.post("/business", { ...form, amenities: amenitiesArray });
      alert("Business submitted successfully!");
      setForm({
        title: "", type: "homestay", location: "", price: "", description: "",
        contactInfo: { phone: "", email: "", website: "" },
        amenities: "", images: [], packages: [],
        policy: { cancellation: "", pricing: "" },
        settings: { isOpen: true, notifications: true }
      });
      setActiveTab("listings");
      fetchData();
    } catch (error) {
      alert(error?.response?.data?.message || "Failed to add business");
    }
  };

  const handleReply = async (reviewId, replyText) => {
    try {
      await api.put(`/reviews/${reviewId}/reply`, { reply: replyText });
      fetchData(); // Refresh reviews
    } catch (error) {
      alert("Failed to reply");
    }
  };

  const handleBookingAction = async (id, status) => {
    if (!window.confirm(`${status === 'confirmed' ? 'Confirm' : 'Cancel'} this booking?`)) return;
    try {
      await api.put(`/bookings/${id}`, { status });
      fetchData();
    } catch (error) {
      alert("Action failed");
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

  if (loading && !stats) return <div className="p-6 flex justify-center"><Loader className="animate-spin" /></div>;

  return (
    <div className="flex h-screen bg-gray-50 font-inter">
      {/* Sidebar Mobile Overlay */}
      {isSidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-20 md:hidden" onClick={() => setIsSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed md:relative z-30 w-64 h-full bg-gray-900 text-white p-6 transition-transform duration-300 ${isSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}>
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-xl font-bold text-white">Vendor Portal 🏪</h1>
          <button onClick={() => setIsSidebarOpen(false)} className="md:hidden text-gray-400">
            <X size={24} />
          </button>
        </div>
        <nav className="space-y-2">
          <SidebarItem id="overview" icon={LayoutDashboard} label="Overview" />
          <SidebarItem id="listings" icon={List} label="My Listings" />
          <SidebarItem id="add" icon={PlusCircle} label="Add Services" />
          <SidebarItem id="bookings" icon={Calendar} label="Bookings" />
          <SidebarItem id="reviews" icon={MessageSquare} label="Reviews" />
          {/* <SidebarItem id="settings" icon={Settings} label="Settings" /> */}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto w-full">
        <header className="bg-white h-16 border-b flex items-center justify-between px-6 sticky top-0 z-10">
          <button onClick={() => setIsSidebarOpen(true)} className="md:hidden text-gray-600">
            <Menu size={24} />
          </button>
          <h2 className="text-xl font-semibold capitalize text-gray-800">{activeTab.replace("-", " ")}</h2>
          <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
            {user.name[0]}
          </div>
        </header>

        <div className="p-6">
          {/* OVERVIEW TAB */}
          {activeTab === "overview" && stats && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border">
                  <p className="text-gray-500 text-sm">Total Earnings</p>
                  <h3 className="text-2xl font-bold mt-1">₹{stats.totalEarnings}</h3>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border">
                  <p className="text-gray-500 text-sm">Active Listings</p>
                  <h3 className="text-2xl font-bold mt-1">{stats.totalListings}</h3>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border">
                  <p className="text-gray-500 text-sm">Total Views</p>
                  <h3 className="text-2xl font-bold mt-1">{stats.views}</h3>
                </div>
              </div>

              {/* Simple Chart */}
              <div className="bg-white p-6 rounded-xl shadow-sm border h-80">
                <h3 className="font-bold text-gray-700 mb-4">Booking Trends 📊</h3>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={[
                    { name: 'Confirmed', value: stats.totalBookings },
                    { name: 'Views', value: stats.views / 5 } // Scaled
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* LISTINGS TAB */}
          {activeTab === "listings" && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {businesses.map(b => (
                <div key={b._id} className="bg-white rounded-xl shadow-sm border overflow-hidden group">
                  <div className="h-40 bg-gray-200 relative">
                    {b.images?.[0] ? (
                      <img src={`http://localhost:5000${b.images[0]}`} alt={b.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <ImageIcon size={40} />
                      </div>
                    )}
                    <span className={`absolute top-2 right-2 px-2 py-1 rounded text-xs font-bold ${b.approved ? "bg-green-500 text-white" : "bg-yellow-500 text-white"
                      }`}>
                      {b.approved ? "Live" : "Pending"}
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-lg">{b.title}</h3>
                    <p className="text-gray-500 text-sm flex items-center gap-1 mt-1">
                      <MapPin size={14} /> {b.location}
                    </p>
                    <div className="mt-3 flex gap-2 flex-wrap">
                      {b.packages?.length > 0 && <span className="bg-blue-50 text-blue-600 text-xs px-2 py-1 rounded">{b.packages.length} Packages</span>}
                      {b.amenities?.length > 0 && <span className="bg-purple-50 text-purple-600 text-xs px-2 py-1 rounded">{b.amenities.length} Amenities</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ADD BUSINESS TAB - ADVANCED */}
          {activeTab === "add" && (
            <div className="bg-white rounded-xl shadow-sm border p-6 max-w-4xl mx-auto">
              <form onSubmit={submitHandler} className="space-y-6">

                {/* Section 1: Basic Info */}
                <div className="border-b pb-4">
                  <h3 className="font-bold text-lg mb-4 text-gray-800">1. Basic Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input className="border p-2 rounded" placeholder="Business Name" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
                    <select className="border p-2 rounded" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                      <option value="homestay">Homestay</option>
                      <option value="hotel">Hotel</option>
                      <option value="taxi">Taxi</option>
                      <option value="bike-rental">Bike Rental</option>
                      <option value="guide">Tour Guide</option>
                      <option value="adventure">Adventure Activity</option>
                    </select>
                    <input className="border p-2 rounded" placeholder="Location" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} required />
                    <input type="number" className="border p-2 rounded" placeholder="Base Price (Starting from)" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} required />
                  </div>
                  <textarea className="w-full border p-2 rounded mt-4" placeholder="Description" rows="3" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} required />
                </div>

                {/* Section 2: Contact & Media */}
                <div className="border-b pb-4">
                  <h3 className="font-bold text-lg mb-4 text-gray-800">2. Contact & Media</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <input className="border p-2 rounded" placeholder="Phone" value={form.contactInfo.phone} onChange={e => setForm({ ...form, contactInfo: { ...form.contactInfo, phone: e.target.value } })} />
                    <input className="border p-2 rounded" placeholder="Email" value={form.contactInfo.email} onChange={e => setForm({ ...form, contactInfo: { ...form.contactInfo, email: e.target.value } })} />
                    <input className="border p-2 rounded" placeholder="Website" value={form.contactInfo.website} onChange={e => setForm({ ...form, contactInfo: { ...form.contactInfo, website: e.target.value } })} />
                  </div>
                  <div className="mt-4">
                    <label className="block text-sm font-medium mb-1">Upload Cover Photo</label>
                    <input type="file" onChange={handleImageUpload} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                    {uploading && <span className="text-sm text-blue-500">Uploading...</span>}
                    {form.images.length > 0 && <span className="text-sm text-green-500 ml-2">Image uploaded!</span>}
                  </div>
                </div>

                {/* Section 3: Packages */}
                <div className="border-b pb-4">
                  <h3 className="font-bold text-lg mb-4 text-gray-800">3. Packages & Services</h3>
                  <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      <input className="border p-2 rounded" placeholder="Name (e.g. Deluxe Room)" value={pkgForm.name} onChange={e => setPkgForm({ ...pkgForm, name: e.target.value })} />
                      <input type="number" className="border p-2 rounded" placeholder="Price" value={pkgForm.price} onChange={e => setPkgForm({ ...pkgForm, price: e.target.value })} />
                      <input type="number" className="border p-2 rounded" placeholder="Capacity" value={pkgForm.capacity} onChange={e => setPkgForm({ ...pkgForm, capacity: e.target.value })} />
                      <input className="border p-2 rounded" placeholder="Desc" value={pkgForm.description} onChange={e => setPkgForm({ ...pkgForm, description: e.target.value })} />
                    </div>
                    <button type="button" onClick={addPackage} className="text-sm bg-gray-800 text-white px-3 py-1 rounded hover:bg-black">Add Package</button>
                  </div>

                  {/* Package List */}
                  <div className="mt-4 space-y-2">
                    {form.packages.map((pkg, idx) => (
                      <div key={idx} className="flex justify-between items-center bg-blue-50 p-3 rounded border border-blue-100">
                        <div>
                          <p className="font-bold">{pkg.name} - ₹{pkg.price}</p>
                          <p className="text-xs text-gray-600">{pkg.description} • Cost: {pkg.capacity}</p>
                        </div>
                        <button type="button" onClick={() => removePackage(idx)} className="text-red-500"><Trash2 size={16} /></button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Section 4: Policies & Settings */}
                <div>
                  <h3 className="font-bold text-lg mb-4 text-gray-800">4. Policies & Settings</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <textarea className="border p-2 rounded" placeholder="Cancellation Policy" rows="2" value={form.policy.cancellation} onChange={e => setForm({ ...form, policy: { ...form.policy, cancellation: e.target.value } })} />
                    <textarea className="border p-2 rounded" placeholder="Pricing Policy" rows="2" value={form.policy.pricing} onChange={e => setForm({ ...form, policy: { ...form.policy, pricing: e.target.value } })} />
                  </div>
                  <div className="mt-4 flex items-center gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={form.settings.isOpen} onChange={e => setForm({ ...form, settings: { ...form.settings, isOpen: e.target.checked } })} />
                      <span className="text-sm font-medium">Open for Bookings</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={form.settings.notifications} onChange={e => setForm({ ...form, settings: { ...form.settings, notifications: e.target.checked } })} />
                      <span className="text-sm font-medium">Enable Notifications</span>
                    </label>
                  </div>
                </div>

                <button type="submit" className="w-full bg-blue-600 text-white p-3 rounded-lg font-bold hover:bg-blue-700 transition">
                  Submit Business for Approval
                </button>
              </form>
            </div>
          )}

          {/* REVIEWS TAB */}
          {activeTab === "reviews" && (
            <div className="space-y-4 max-w-3xl mx-auto">
              {reviews.length === 0 ? <div className="text-center text-gray-500 py-10">No reviews yet.</div> : reviews.map(review => (
                <div key={review._id} className="bg-white p-6 rounded-xl shadow-sm border">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold">{review.userId?.name || "Anonymous"}</h4>
                      <div className="flex text-yellow-400 my-1">
                        {[...Array(5)].map((_, i) => (
                          <span key={i}>{i < review.rating ? "★" : "☆"}</span>
                        ))}
                      </div>
                      <p className="text-gray-600 mt-2">{review.comment}</p>
                      <p className="text-xs text-gray-400 mt-1">{new Date(review.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>

                  {/* Reply Section */}
                  <div className="mt-4 pl-4 border-l-2 border-gray-200">
                    {review.reply ? (
                      <div>
                        <p className="text-sm font-bold text-blue-600">Your Reply:</p>
                        <p className="text-gray-600 text-sm">{review.reply}</p>
                      </div>
                    ) : (
                      <div className="mt-2">
                        <input
                          placeholder="Write a reply..."
                          className="border p-2 rounded text-sm w-full"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleReply(review._id, e.target.value);
                          }}
                        />
                        <p className="text-xs text-gray-400 mt-1">Press Enter to reply</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* BOOKINGS TAB - Reused logic from previous, customized if needed */}
          {activeTab === "bookings" && (
            <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="p-4">Guest</th>
                    <th className="p-4">Service</th>
                    <th className="p-4">Date</th>
                    <th className="p-4">Price</th>
                    <th className="p-4">Payment</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {bookings.map(b => (
                    <tr key={b._id}>
                      <td className="p-4">{b.userId?.name || "Unknown"}</td>
                      <td className="p-4">{b.businessId?.title}</td>
                      <td className="p-4">{new Date(b.date).toLocaleDateString()}</td>
                      <td className="p-4 font-bold">₹{b.totalPrice}</td>
                      <td className="p-4 capitalize">{b.paymentMethod}</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${b.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                          b.status === 'cancelled' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                          }`}>{b.status}</span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <button onClick={() => setSelectedBooking(b)} className="text-blue-600 hover:underline text-sm font-semibold">View</button>
                          {b.status === 'pending' && (
                            <>
                              <button onClick={() => handleBookingAction(b._id, 'confirmed')} className="text-green-600 hover:text-green-800 font-bold text-xs border border-green-200 bg-green-50 px-2 py-1 rounded">Accept</button>
                              <button onClick={() => handleBookingAction(b._id, 'cancelled')} className="text-red-500 hover:text-red-800 text-xs border border-red-200 bg-red-50 px-2 py-1 rounded">Reject</button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </div>
      </main>

      {/* Booking Details Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full p-6 relative">
            <button
              onClick={() => setSelectedBooking(null)}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
            >
              <X size={24} />
            </button>
            <h3 className="text-xl font-bold mb-4">Booking Details</h3>

            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-gray-500 text-xs uppercase mb-1">Customer</p>
                <p className="font-bold text-lg">{selectedBooking.userId?.name}</p>
                <p className="text-sm">{selectedBooking.userId?.email}</p>
                <p className="text-sm">{selectedBooking.mobile}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-500 text-xs uppercase mb-1">Service</p>
                  <p className="font-semibold">{selectedBooking.businessId?.title}</p>
                  <p className="text-sm italic">{selectedBooking.businessId?.type}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-xs uppercase mb-1">Payment</p>
                  <p className="font-semibold">{selectedBooking.paymentMethod}</p>
                  <p className="text-indigo-600 font-bold">₹{selectedBooking.totalPrice}</p>
                </div>
              </div>

              <div className="border-t pt-2">
                <p className="text-gray-500 text-xs uppercase mb-2">Requirements</p>
                {selectedBooking.visitTime && <p><strong>Time:</strong> {selectedBooking.visitTime}</p>}
                {selectedBooking.guests && <p><strong>Guests:</strong> {selectedBooking.guests}</p>}
                {selectedBooking.checkInDate && <p><strong>Check-In:</strong> {new Date(selectedBooking.checkInDate).toLocaleDateString()}</p>}
                {selectedBooking.checkOutDate && <p><strong>Check-Out:</strong> {new Date(selectedBooking.checkOutDate).toLocaleDateString()}</p>}
                {selectedBooking.pickupLocation && <p><strong>Pickup:</strong> {selectedBooking.pickupLocation}</p>}
                {selectedBooking.dropLocation && <p><strong>Drop:</strong> {selectedBooking.dropLocation}</p>}
                {selectedBooking.rentalDuration && <p><strong>Duration:</strong> {selectedBooking.rentalDuration}</p>}
              </div>

              {selectedBooking.specialNote && (
                <div className="bg-yellow-50 p-3 rounded border border-yellow-200">
                  <p className="text-xs font-bold text-yellow-800 uppercase mb-1">Special Request</p>
                  <p className="text-sm text-yellow-900">"{selectedBooking.specialNote}"</p>
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setSelectedBooking(null)} className="px-4 py-2 border rounded-lg hover:bg-gray-50">Close</button>
              {selectedBooking.status === 'pending' && (
                <>
                  <button onClick={() => { handleBookingAction(selectedBooking._id, 'cancelled'); setSelectedBooking(null); }} className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200">Reject</button>
                  <button onClick={() => { handleBookingAction(selectedBooking._id, 'confirmed'); setSelectedBooking(null); }} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">Accept Booking</button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BusinessDashboard;
