import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const BusinessDashboard = () => {
  const { user } = useAuth();

  // 🔐 DOUBLE SAFETY: UI-level role check
  if (!user || user.role !== "business") {
    return <div className="p-6">Access Denied</div>;
  }

  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    title: "",
    type: "homestay",
    location: "",
    price: "",
    description: ""
  });

  const fetchMyBusinesses = async () => {
    try {
      const { data } = await api.get("/business/my");
      setBusinesses(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyBusinesses();
  }, []);

  const submitHandler = async (e) => {
    e.preventDefault();

    try {
      await api.post("/business", form);
      alert("Business added successfully (awaiting admin approval)");
      setShowForm(false);
      setForm({
        title: "",
        type: "homestay",
        location: "",
        price: "",
        description: ""
      });
      fetchMyBusinesses();
    } catch (error) {
      alert(
        error?.response?.data?.message ||
        "Failed to add business"
      );
    }
  };

  if (loading) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">
        Business Dashboard 🏔️
      </h1>

      {/* ADD BUSINESS BUTTON (BUSINESS ONLY) */}
      <button
        onClick={() => setShowForm(!showForm)}
        className="bg-primary text-white px-4 py-2 rounded mb-6"
      >
        {showForm ? "Close Form" : "+ Add New Business"}
      </button>

      {/* ADD BUSINESS FORM */}
      {showForm && (
        <form
          onSubmit={submitHandler}
          className="bg-white shadow rounded p-4 mb-6"
        >
          <input
            className="border p-2 w-full mb-2"
            placeholder="Business Name"
            value={form.title}
            onChange={(e) =>
              setForm({ ...form, title: e.target.value })
            }
            required
          />

          <select
            className="border p-2 w-full mb-2"
            value={form.type}
            onChange={(e) =>
              setForm({ ...form, type: e.target.value })
            }
          >
            <option value="homestay">Homestay</option>
            <option value="guide">Guide</option>
            <option value="taxi">Taxi</option>
          </select>

          <input
            className="border p-2 w-full mb-2"
            placeholder="Location (e.g. Nubra Valley)"
            value={form.location}
            onChange={(e) =>
              setForm({ ...form, location: e.target.value })
            }
            required
          />

          <input
            type="number"
            className="border p-2 w-full mb-2"
            placeholder="Price"
            value={form.price}
            onChange={(e) =>
              setForm({ ...form, price: e.target.value })
            }
            required
          />

          <textarea
            className="border p-2 w-full mb-2"
            placeholder="Description"
            value={form.description}
            onChange={(e) =>
              setForm({ ...form, description: e.target.value })
            }
            required
          />

          <button
            type="submit"
            className="bg-primary text-white px-4 py-2 rounded w-full"
          >
            Save Business
          </button>
        </form>
      )}

      {/* BUSINESS LIST */}
      {businesses.length === 0 ? (
        <div className="bg-yellow-100 p-4 rounded">
          No businesses added yet
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {businesses.map((b) => (
            <div key={b._id} className="bg-white p-4 shadow rounded">
              <h3 className="font-semibold">{b.title}</h3>
              <p>📍 {b.location}</p>
              <p>₹{b.price}</p>
              <p className="text-sm">
                Status:{" "}
                <span
                  className={
                    b.approved ? "text-green-600" : "text-red-600"
                  }
                >
                  {b.approved ? "Approved" : "Pending"}
                </span>
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BusinessDashboard;
