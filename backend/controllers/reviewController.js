const Review = require("../models/Review");
const Booking = require("../models/Booking");

// POST /api/reviews — Create a review for a completed booking
const createReview = async (req, res) => {
  try {
    const { bookingId, rating, comment } = req.body;

    if (!bookingId || !rating) {
      return res.status(400).json({ message: "Booking ID and rating are required" });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    // Only the customer who booked can review
    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You can only review your own bookings" });
    }

    if (booking.status !== "completed") {
      return res.status(400).json({ message: "Can only review completed bookings" });
    }

    // Check if already reviewed
    const existing = await Review.findOne({ booking: bookingId });
    if (existing) {
      return res.status(400).json({ message: "You have already reviewed this booking" });
    }

    const review = await Review.create({
      booking: bookingId,
      service: booking.service,
      user: req.user._id,
      rating: Math.min(5, Math.max(1, Number(rating))),
      comment: comment || "",
    });

    res.status(201).json({ success: true, data: review });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/reviews/service/:serviceId — Get all reviews for a service
const getServiceReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ service: req.params.serviceId })
      .populate("user", "name")
      .sort({ createdAt: -1 });

    const avg =
      reviews.length > 0
        ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
        : 0;

    res.json({
      success: true,
      count: reviews.length,
      averageRating: Math.round(avg * 10) / 10,
      data: reviews,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/reviews/booking/:bookingId — Check if a booking has a review
const getBookingReview = async (req, res) => {
  try {
    const review = await Review.findOne({ booking: req.params.bookingId });
    res.json({ success: true, data: review });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createReview, getServiceReviews, getBookingReview };
