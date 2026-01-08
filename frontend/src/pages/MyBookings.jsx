import { useEffect, useState } from "react";
import api from "../services/api";

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    api.get("/bookings/my").then(({ data }) => {
      setBookings(data);
    });
  }, []);

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">
        My Bookings
      </h1>

      {bookings.length === 0 ? (
        <p>No bookings yet</p>
      ) : (
        bookings.map((b) => (
          <div
            key={b._id}
            className="bg-white shadow p-4 mb-3"
          >
            <h3 className="font-semibold">
              {b.businessId.title}
            </h3>
            <p>📍 {b.businessId.location}</p>
            <p>Date: {new Date(b.date).toDateString()}</p>
            <p>Status: {b.status}</p>
          </div>
        ))
      )}
    </div>
  );
};

export default MyBookings;
