const User = require("../models/User");
const Service = require("../models/Service");
const Booking = require("../models/Booking");

// GET /api/admin/stats — Platform-wide statistics
const getPlatformStats = async (_req, res) => {
  try {
    const [totalUsers, totalProviders, totalServices, totalBookings, revenueAgg] =
      await Promise.all([
        User.countDocuments({ role: "customer" }),
        User.countDocuments({ role: "provider" }),
        Service.countDocuments(),
        Booking.countDocuments(),
        Booking.aggregate([
          { $match: { status: { $in: ["completed", "confirmed", "in-progress"] } } },
          {
            $group: {
              _id: null,
              total: { $sum: "$amount" },
            },
          },
        ]),
      ]);

    const totalRevenue = revenueAgg.length > 0 ? revenueAgg[0].total : 0;

    // Recent bookings count (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentBookings = await Booking.countDocuments({
      createdAt: { $gte: sevenDaysAgo },
    });

    // Status breakdown
    const statusBreakdown = await Booking.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    const statusMap = {};
    statusBreakdown.forEach((s) => {
      statusMap[s._id] = s.count;
    });

    res.json({
      success: true,
      data: {
        totalUsers,
        totalProviders,
        totalServices,
        totalBookings,
        totalRevenue,
        recentBookings,
        statusBreakdown: statusMap,
      },
    });
  } catch (err) {
    console.error("Stats error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// GET /api/admin/users — Paginated user list with search and role filter
const getAllUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const filter = {};

    // Role filter
    if (req.query.role && req.query.role !== "all") {
      filter.role = req.query.role;
    }

    // Search by name or email
    if (req.query.search) {
      const regex = { $regex: req.query.search, $options: "i" };
      filter.$or = [{ name: regex }, { email: regex }];
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .select("-password")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      User.countDocuments(filter),
    ]);

    res.json({
      success: true,
      count: users.length,
      total,
      pages: Math.ceil(total / limit),
      currentPage: page,
      data: users,
    });
  } catch (err) {
    console.error("Get users error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// PATCH /api/admin/users/:id/role — Update user role
const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;

    if (!["customer", "provider", "admin"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    // Prevent self-demotion
    if (req.params.id === req.user._id.toString() && role !== "admin") {
      return res.status(400).json({ message: "Cannot change your own admin role" });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select("-password");

    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({ success: true, data: user });
  } catch (err) {
    res.status(500).json({ message: "Failed to update role" });
  }
};

// DELETE /api/admin/users/:id — Delete user
const deleteUser = async (req, res) => {
  try {
    // Prevent self-deletion
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: "Cannot delete your own account" });
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    // Also delete that user's bookings
    await Booking.deleteMany({ user: req.params.id });

    res.json({ success: true, message: "User deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete user" });
  }
};

// GET /api/admin/bookings — All bookings with populated data
const getAdminBookings = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.status && req.query.status !== "all") {
      filter.status = req.query.status;
    }

    const [bookings, total] = await Promise.all([
      Booking.find(filter)
        .populate("user", "name email phone")
        .populate("service", "title category price image")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Booking.countDocuments(filter),
    ]);

    res.json({
      success: true,
      count: bookings.length,
      total,
      pages: Math.ceil(total / limit),
      currentPage: page,
      data: bookings,
    });
  } catch (err) {
    console.error("Get bookings error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// PATCH /api/admin/bookings/:id/status — Update booking status
const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ["pending", "confirmed", "in-progress", "completed", "cancelled"];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const updateData = { status };
    // Auto-mark as paid when completed
    if (status === "completed") {
      updateData.paymentStatus = "paid";
    }

    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    )
      .populate("user", "name email")
      .populate("service", "title category price");

    if (!booking) return res.status(404).json({ message: "Booking not found" });

    res.json({ success: true, data: booking });
  } catch (err) {
    res.status(500).json({ message: "Failed to update booking" });
  }
};

module.exports = {
  getPlatformStats,
  getAllUsers,
  updateUserRole,
  deleteUser,
  getAdminBookings,
  updateBookingStatus,
};
