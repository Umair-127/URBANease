const User = require('../models/User');
const Booking = require('../models/Booking');
const Service = require('../models/Service');

// GET /api/admin/stats — Platform-wide KPI aggregation
exports.getPlatformStats = async (req, res, next) => {
  try {
    const [totalUsers, totalProviders, totalBookings, revenueAgg, totalServices] = await Promise.all([
      User.countDocuments({ role: 'customer' }),
      User.countDocuments({ role: 'provider' }),
      Booking.countDocuments(),
      Booking.aggregate([{ $group: { _id: null, total: { $sum: '$price' } } }]),
      Service.countDocuments(),
    ]);

    const totalRevenue = revenueAgg.length > 0 ? revenueAgg[0].total : 0;

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalProviders,
        totalBookings,
        totalRevenue,
        totalServices,
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/users — All users (paginated)
exports.getAllUsers = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find().sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments(),
    ]);

    res.status(200).json({
      success: true,
      count: users.length,
      total,
      pages: Math.ceil(total / limit),
      currentPage: page,
      data: users,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/bookings — All bookings (paginated)
exports.getAllBookings = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;

    const [bookings, total] = await Promise.all([
      Booking.find()
        .populate('customer', 'name email')
        .populate('service', 'name category')
        .populate('provider', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Booking.countDocuments(),
    ]);

    res.status(200).json({
      success: true,
      count: bookings.length,
      total,
      pages: Math.ceil(total / limit),
      currentPage: page,
      data: bookings,
    });
  } catch (err) {
    next(err);
  }
};
