import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";

const Booking = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [date, setDate] = useState("");

  const submitHandler = async (e) => {
    e.preventDefault();
    try {
      await api.post("/bookings", {
        businessId: id,
        date
      });
      alert("Booking successful");
      navigate("/my-bookings");
    } catch {
      alert("Booking failed");
    }
  };

  return (
    <div className="p-6 max-w-md mx-auto">
      <h2 className="text-xl font-bold mb-4">
        Book Service
      </h2>

      <form onSubmit={submitHandler}>
        <input
          type="date"
          className="border p-2 w-full mb-4"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />

        <button className="bg-primary text-white w-full py-2 rounded">
          Confirm Booking
        </button>
      </form>
    </div>
  );
};

export default Booking;
