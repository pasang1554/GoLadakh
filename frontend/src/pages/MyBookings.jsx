import { useEffect, useState } from "react";
import api from "../services/api";

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState(null);

  useEffect(() => {
    api.get("/bookings/my")
      .then(({ data }) => setBookings(data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed': return 'text-green-600 bg-green-100 border-green-200';
      case 'cancelled': return 'text-red-600 bg-red-100 border-red-200';
      default: return 'text-yellow-600 bg-yellow-100 border-yellow-200';
    }
  };

  /* Review Logic */
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: "" });
  const [reviewBookingId, setReviewBookingId] = useState(null);

  const openReviewModal = (booking) => {
    setReviewBookingId(booking._id);
    // businessId is needed for the backend submit
    setReviewForm({ ...reviewForm, businessId: booking.businessId?._id });
    setShowReviewModal(true);
  };

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      await api.post("/reviews", {
        businessId: reviewForm.businessId,
        rating: reviewForm.rating,
        comment: reviewForm.comment
      });
      alert("Review submitted successfully!");
      setShowReviewModal(false);
      setReviewForm({ rating: 5, comment: "" });
    } catch (error) {
      alert("Failed to submit review");
    }
  };

  if (loading) return <div className="p-10 text-center">Loading bookings...</div>;

  return (
    <div className="p-6 max-w-6xl mx-auto min-h-screen bg-gray-50">
      <h1 className="text-3xl font-extrabold mb-8 text-gray-800 tracking-tight">
        My Bookings
      </h1>

      {bookings.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-lg shadow-sm">
          <p className="text-gray-500 text-lg">You haven't made any bookings yet.</p>
          <a href="/explore" className="text-primary font-semibold mt-4 inline-block hover:underline">Explore Ladakh</a>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {bookings.map((b) => (
            <div
              key={b._id}
              className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow border border-gray-100 flex flex-col justify-between"
            >
              <div>
                <div className="flex justify-between items-start mb-4">
                  <h3 className="font-bold text-xl text-gray-900 line-clamp-1">
                    {b.businessId?.title || "Business Removed"}
                  </h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize border ${getStatusColor(b.status)}`}>
                    {b.status}
                  </span>
                </div>

                <p className="text-gray-600 flex items-center mb-2">
                  <span className="mr-2">📍</span>
                  {b.businessId?.location || "Unknown Location"}
                </p>

                <div className="text-sm text-gray-500 space-y-1 mt-4">
                  <p className="flex justify-between">
                    <span>Date:</span>
                    <span className="font-medium text-gray-800">
                      {new Date(b.date).toDateString()}
                    </span>
                  </p>

                  {b.totalPrice && (
                    <p className="flex justify-between">
                      <span>Total:</span>
                      <span className="font-medium text-indigo-600">₹{b.totalPrice}</span>
                    </p>
                  )}

                  {b.paymentMethod && (
                    <p className="flex justify-between">
                      <span>Payment:</span>
                      <span className="font-medium">{b.paymentMethod}</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-2">
                <button
                  onClick={() => setSelectedBooking(b)}
                  className="w-full text-center text-primary border border-primary py-2 rounded-lg hover:bg-primary hover:text-white transition-colors text-sm font-semibold"
                >
                  View Details
                </button>
                {b.status === 'confirmed' && (
                  <button
                    onClick={() => openReviewModal(b)}
                    className="w-full text-center text-yellow-600 border border-yellow-400 py-2 rounded-lg hover:bg-yellow-50 transition-colors text-sm font-semibold"
                  >
                    ⭐ Leave Review
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-sm w-full p-6 relative">
            <button onClick={() => setShowReviewModal(false)} className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 font-bold text-xl">&times;</button>
            <h2 className="text-xl font-bold mb-4">Rate your Experience</h2>

            <form onSubmit={submitReview} className="space-y-4">
              <div>
                <label className="block text-sm font-bold mb-1">Rating</label>
                <select
                  className="w-full border p-2 rounded"
                  value={reviewForm.rating}
                  onChange={(e) => setReviewForm({ ...reviewForm, rating: e.target.value })}
                >
                  <option value="5">⭐⭐⭐⭐⭐ (Excellent)</option>
                  <option value="4">⭐⭐⭐⭐ (Good)</option>
                  <option value="3">⭐⭐⭐ (Average)</option>
                  <option value="2">⭐⭐ (Poor)</option>
                  <option value="1">⭐ (Terrible)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">Comment</label>
                <textarea
                  className="w-full border p-2 rounded"
                  rows="3"
                  required
                  placeholder="How was your experience?"
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                ></textarea>
              </div>

              <button type="submit" className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 rounded">Submit Review</button>
            </form>
          </div>
        </div>
      )}

      {/* Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6 relative">
            <button
              onClick={() => setSelectedBooking(null)}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 font-bold text-xl"
            >
              &times;
            </button>

            <h2 className="text-2xl font-bold mb-4 pr-8 text-gray-800">
              {selectedBooking.businessId?.title}
            </h2>

            <div className="space-y-3 text-gray-600">
              <p><strong>Type:</strong> <span className="capitalize">{selectedBooking.businessId?.type}</span></p>
              <p><strong>Status:</strong> <span className="capitalize">{selectedBooking.status}</span></p>
              <p><strong>Date:</strong> {new Date(selectedBooking.date).toDateString()}</p>

              {/* Dynamic Fields */}
              {selectedBooking.checkInDate && (
                <>
                  <p><strong>Check-In:</strong> {new Date(selectedBooking.checkInDate).toDateString()}</p>
                  <p><strong>Check-Out:</strong> {new Date(selectedBooking.checkOutDate).toDateString()}</p>
                </>
              )}
              {selectedBooking.visitTime && <p><strong>Time:</strong> {selectedBooking.visitTime}</p>}
              {selectedBooking.guests && <p><strong>Guests:</strong> {selectedBooking.guests}</p>}
              {selectedBooking.pickupLocation && (
                <>
                  <p><strong>Pickup:</strong> {selectedBooking.pickupLocation}</p>
                  <p><strong>Drop:</strong> {selectedBooking.dropLocation}</p>
                </>
              )}

              <div className="bg-gray-50 p-3 rounded mt-2">
                <p><strong>Total Price:</strong> ₹{selectedBooking.totalPrice}</p>
                <p><strong>Payment:</strong> {selectedBooking.paymentMethod}</p>
              </div>

              {selectedBooking.specialNote && (
                <div className="mt-2">
                  <strong>Note:</strong>
                  <p className="text-sm italic p-2 bg-yellow-50 border border-yellow-100 rounded">
                    "{selectedBooking.specialNote}"
                  </p>
                </div>
              )}
            </div>

            <button
              onClick={() => setSelectedBooking(null)}
              className="mt-6 w-full bg-primary text-white py-2 rounded-lg font-semibold hover:bg-green-700"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyBookings;
