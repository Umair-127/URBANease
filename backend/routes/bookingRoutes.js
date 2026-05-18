const express = require("express");
const router = express.Router();
const {
  createBooking,
  getMyBookings,
  getCustomerBookings,
  getProviderBookings,
  acceptBooking,
  getBookingById,
  getAllBookings,
  updateStatus,
  cancelBooking,
} = require("../controllers/bookingController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

router.post("/",              protect, createBooking);
router.get("/",               protect, getMyBookings);
router.get("/customer",       protect, getCustomerBookings);
router.get("/provider",       protect, getProviderBookings);
router.get("/all",            protect, adminOnly, getAllBookings);
router.get("/:id",            protect, getBookingById);
router.patch("/:id/accept",   protect, acceptBooking);      // provider accepts a job
router.patch("/:id/status",   protect, updateStatus);
router.delete("/:id",         protect, cancelBooking);

module.exports = router;
