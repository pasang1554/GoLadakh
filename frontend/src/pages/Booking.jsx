import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";

const Booking = () => {
  const { id } = useParams(); // Business ID
  const navigate = useNavigate();

  const [business, setBusiness] = useState(null);
  const [loading, setLoading] = useState(true);

  // General Fields
  const [formData, setFormData] = useState({
    date: "",
    fullName: "",
    mobile: "",
    email: "",
    paymentMethod: "UPI", // UPI, Cash, PayLater
    specialNote: "",
    termsAccepted: false,

    // Specifics
    checkInDate: "",
    checkOutDate: "",
    guests: 1,
    pickupLocation: "",
    dropLocation: "",
    rentalDuration: 1,
    visitTime: "",
    licenseVerified: false
  });

  // Fetch Business Details
  useEffect(() => {
    const fetchBusiness = async () => {
      try {
        // Assuming we have an endpoint to get single business by ID 
        // If not, we might need to filter from all businesses list or add the endpoint
        // Let's assume GET /businesses/:id exists
        // If it doesn't, we will check businessRoutes.js next.
        // Actually, previous chat logs showed `router.put("/:id"...)` but maybe not public GET /:id?
        // Let's assume we can get it via `getApprovedBusinesses` and finding it, OR add the endpoint. 
        // For now, let's try assuming the user context has it or specific fetch. 
        // A better approach is to implement GET /api/business/:id if missing.
        // Let's assume it exists or I will fix it.
        const { data } = await api.get(`/business/${id}`);
        setBusiness(data);
        setLoading(false);
      } catch (error) {
        console.error("Failed to fetch business", error);
        // Fallback or error
        // For development, I will mock if needed or rely on backend fix
        setLoading(false);
      }
    };
    fetchBusiness();
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  // Calculate Total Price
  const calculateTotal = () => {
    if (!business) return 0;
    let basePrice = business.price || 0;

    // Logic based on type
    if (business.type === "homestay") {
      // Days * Price
      if (formData.checkInDate && formData.checkOutDate) {
        const start = new Date(formData.checkInDate);
        const end = new Date(formData.checkOutDate);
        const diffTime = Math.abs(end - start);
        const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;
        return basePrice * days * (formData.guests || 1);
      }
    } else if (business.type === "bike-rental") {
      return basePrice * (formData.rentalDuration || 1);
    } else if (business.type === "taxi") {
      // Flat rate or per km? Assuming flat for now or base
      return basePrice;
    }
    return basePrice;
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    if (!formData.termsAccepted) {
      alert("Please accept the terms and conditions.");
      return;
    }

    try {
      await api.post("/bookings", {
        businessId: id,
        totalPrice: calculateTotal(),
        ...formData
      });
      alert("Booking confirmed successfully!");
      navigate("/my-bookings");
    } catch (error) {
      console.error(error);
      alert("Booking failed. Please try again.");
    }
  };

  if (loading) return <div>Loading business details...</div>;
  if (!business) return <div>Business not found</div>;

  const totalPrice = calculateTotal();

  return (
    <div className="max-w-3xl mx-auto p-6 bg-white shadow-lg rounded-lg mt-10">
      <h2 className="text-3xl font-bold mb-2">Book {business.title}</h2>
      <p className="text-gray-600 mb-6 capitalize">{business.type} | ₹{business.price}/unit</p>

      <form onSubmit={submitHandler} className="space-y-6">

        {/* === SECTION 1: Service Details (Dynamic) === */}
        <div className="bg-gray-50 p-4 rounded-md border">
          <h3 className="font-semibold mb-3 text-lg">Service Details</h3>

          {/* HOMESTAY */}
          {business.type === "homestay" && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm mb-1">Check-In</label>
                <input type="date" name="checkInDate" required className="w-full border p-2 rounded" onChange={handleChange} />
              </div>
              <div>
                <label className="block text-sm mb-1">Check-Out</label>
                <input type="date" name="checkOutDate" required className="w-full border p-2 rounded" onChange={handleChange} />
              </div>
              <div>
                <label className="block text-sm mb-1">Guests</label>
                <input type="number" name="guests" min="1" required className="w-full border p-2 rounded" value={formData.guests} onChange={handleChange} />
              </div>
            </div>
          )}

          {/* TAXI */}
          {business.type === "taxi" && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm mb-1">Date</label>
                  <input type="date" name="date" required className="w-full border p-2 rounded" onChange={handleChange} />
                </div>
                <div>
                  <label className="block text-sm mb-1">Time</label>
                  <input type="time" name="visitTime" required className="w-full border p-2 rounded" onChange={handleChange} />
                </div>
              </div>
              <div>
                <label className="block text-sm mb-1">Pickup Location</label>
                <input type="text" name="pickupLocation" required placeholder="From where?" className="w-full border p-2 rounded" onChange={handleChange} />
              </div>
              <div>
                <label className="block text-sm mb-1">Drop Location</label>
                <input type="text" name="dropLocation" required placeholder="To where?" className="w-full border p-2 rounded" onChange={handleChange} />
              </div>
            </div>
          )}

          {/* CAFE / Adventure */}
          {(business.type === "guide" || business.type === "adventure") && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm mb-1">Date</label>
                <input type="date" name="date" required className="w-full border p-2 rounded" onChange={handleChange} />
              </div>
              <div>
                <label className="block text-sm mb-1">Preferred Time</label>
                <input type="time" name="visitTime" required className="w-full border p-2 rounded" onChange={handleChange} />
              </div>
              <div>
                <label className="block text-sm mb-1">Number of People</label>
                <input type="number" name="guests" min="1" required className="w-full border p-2 rounded" value={formData.guests} onChange={handleChange} />
              </div>
            </div>
          )}

          {/* BIKE RENTAL */}
          {business.type === "bike-rental" && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm mb-1">Date</label>
                  <input type="date" name="date" required className="w-full border p-2 rounded" onChange={handleChange} />
                </div>
                <div>
                  <label className="block text-sm mb-1">Duration (Hours/Days)</label>
                  <input type="number" name="rentalDuration" min="1" required className="w-full border p-2 rounded" onChange={handleChange} />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" name="licenseVerified" required onChange={handleChange} />
                <label className="text-sm">I verify that I hold a valid driving license.</label>
              </div>
            </div>
          )}

          {/* Fallback Date if not specific */}
          {!["homestay", "taxi", "bike-rental", "guide", "adventure"].includes(business.type) && (
            <div>
              <label className="block text-sm mb-1">Service Date</label>
              <input type="date" name="date" required className="w-full border p-2 rounded" onChange={handleChange} />
            </div>
          )}
        </div>

        {/* === SECTION 2: Personal Details === */}
        <div className="bg-gray-50 p-4 rounded-md border">
          <h3 className="font-semibold mb-3 text-lg">Your Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input type="text" name="fullName" placeholder="Full Name" required className="w-full border p-2 rounded" onChange={handleChange} />
            <input type="email" name="email" placeholder="Email Address" required className="w-full border p-2 rounded" onChange={handleChange} />
            <input type="tel" name="mobile" placeholder="Mobile Number" required className="w-full border p-2 rounded" onChange={handleChange} />
          </div>
          <textarea name="specialNote" placeholder="Any special requests or notes?" className="w-full border p-2 rounded mt-4 h-20" onChange={handleChange}></textarea>
        </div>

        {/* === SECTION 3: Payment & Confirmation === */}
        <div className="bg-indigo-50 p-4 rounded-md border border-indigo-100">
          <div className="flex justify-between items-center mb-4 border-b border-indigo-200 pb-2">
            <span className="font-bold text-lg text-indigo-900">Total Amount</span>
            <span className="font-bold text-2xl text-indigo-600">₹{totalPrice}</span>
          </div>

          <h4 className="font-semibold mb-2">Payment Method</h4>
          <div className="flex gap-4 mb-4">
            {["UPI", "Cash", "PayLater"].map((method) => (
              <label key={method} className="flex items-center gap-2 cursor-pointer border p-3 rounded-md bg-white hover:border-indigo-500">
                <input
                  type="radio"
                  name="paymentMethod"
                  value={method}
                  checked={formData.paymentMethod === method}
                  onChange={handleChange}
                />
                {method}
              </label>
            ))}
          </div>

          <div className="flex items-start gap-2 mt-4">
            <input type="checkbox" name="termsAccepted" required onChange={handleChange} className="mt-1" />
            <p className="text-sm text-gray-600">
              I agree to the <span className="text-indigo-600 underline">booking terms and cancellation policy</span>.
            </p>
          </div>
        </div>

        <button type="submit" className="w-full bg-primary hover:bg-green-700 text-white font-bold py-3 rounded-lg text-lg transition-colors shadow-lg">
          Confirm Booking
        </button>

      </form>
    </div>
  );
};

export default Booking;
