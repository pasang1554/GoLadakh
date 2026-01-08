import { useEffect, useState } from "react";
import api from "../services/api";

const AdminPanel = () => {
  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBusinesses = async () => {
    try {
      const { data } = await api.get("/business");
      setBusinesses(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBusinesses();
  }, []);

  const approveHandler = async (id) => {
    try {
      await api.put(`/business/approve/${id}`);
      alert("Business approved");
      fetchBusinesses();
    } catch (error) {
      alert("Approval failed");
    }
  };

  if (loading) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">
        Admin Panel 🛡️
      </h1>

      {businesses.length === 0 ? (
        <div>No businesses found</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {businesses.map((b) => (
            <div
              key={b._id}
              className="bg-white shadow rounded p-4"
            >
              <h3 className="font-semibold text-lg">
                {b.title}
              </h3>
              <p>📍 {b.location}</p>
              <p>₹{b.price}</p>

              <p className="text-sm mt-2">
                Status:{" "}
                <span
                  className={
                    b.approved
                      ? "text-green-600"
                      : "text-red-600"
                  }
                >
                  {b.approved ? "Approved" : "Pending"}
                </span>
              </p>

              {!b.approved && (
                <button
                  onClick={() => approveHandler(b._id)}
                  className="mt-3 bg-green-600 text-white px-4 py-2 rounded"
                >
                  Approve
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
