const express = require("express");
const router = express.Router();

const {
  getPlatformStats,
  getAllUsers,
  updateUserRole,
  deleteUser,
  getAdminBookings,
  updateBookingStatus,
} = require("../controllers/adminController");

const { protect, adminOnly } = require("../middleware/authMiddleware");

// All admin routes require authentication + admin role
router.use(protect, adminOnly);

// Stats
router.get("/stats", getPlatformStats);

// Users
router.get("/users", getAllUsers);
router.patch("/users/:id/role", updateUserRole);
router.delete("/users/:id", deleteUser);

// Bookings
router.get("/bookings", getAdminBookings);
router.patch("/bookings/:id/status", updateBookingStatus);

module.exports = router;
