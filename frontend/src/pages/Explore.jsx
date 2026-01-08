import api from "../services/api";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Explore = () => {
  const [services, setServices] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    const fetchServices = async () => {
      const { data } = await api.get("/business");
      setServices(data);
    };
    fetchServices();
  }, []);

  return (
    <div className="bg-bg min-h-screen">
      {/* Header */}
      <div className="bg-primary text-white py-10 text-center">
        <h1 className="text-3xl md:text-4xl font-bold">
          Explore Ladakh Services 🌄
        </h1>
        <p className="mt-2 text-lg">
          Homestays • Guides • Taxi Services
        </p>
      </div>

      {/* Services Grid */}
      <div className="max-w-6xl mx-auto p-6 grid gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
        {services.map((item) => (
          <div
            key={item._id}
            className="bg-white rounded-xl shadow-md overflow-hidden"
          >
            <img
              src={
                item.images?.[0] ||
                "https://images.unsplash.com/photo-1601924582975-7f1b8c3e0e2e"
              }
              alt={item.title}
              className="h-48 w-full object-cover"
            />

            <div className="p-4">
              <h3 className="text-lg font-bold">{item.title}</h3>
              <p className="text-sm text-gray-600">
                📍 {item.location}
              </p>

              <p className="mt-2 text-primary font-semibold">
                ₹{item.price}
              </p>

              <p className="text-sm mt-2 text-gray-700">
                {item.description.substring(0, 80)}...
              </p>

              {/* ✅ BOOK NOW — ONLY FOR TOURIST */}
              {user?.role === "user" && (
                <Link
                  to={`/book/${item._id}`}
                  className="mt-4 block text-center bg-green-600 text-white py-2 rounded-lg"
                >
                  Book Now
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Explore;
