const express = require("express");
const router = express.Router();
const { createReview, getServiceReviews, getBookingReview } = require("../controllers/reviewController");
const { protect } = require("../middleware/authMiddleware");

router.post("/", protect, createReview);
router.get("/service/:serviceId", getServiceReviews);
router.get("/booking/:bookingId", protect, getBookingReview);

module.exports = router;
