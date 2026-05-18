const Booking = require('../models/Booking');
const Service = require('../models/Service');

// Create a booking
exports.createBooking = async (req, res, next) => {
  try {
    const { serviceId, date, time, address } = req.body;

    const service = await Service.findById(serviceId);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    const booking = await Booking.create({
      customer: req.user.id,
      service: serviceId,
      date,
      time,
      address,
      price: service.price + 99, // Service price + platform fee
    });

    // Populate for response
    await booking.populate('service');

    res.status(201).json({ success: true, data: booking });
  } catch (err) {
    next(err);
  }
};

// Get customer bookings
exports.getCustomerBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ customer: req.user.id })
      .populate('service')
      .populate('provider', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: bookings.length, data: bookings });
  } catch (err) {
    next(err);
  }
};

// Get provider bookings (Jobs)
exports.getProviderJobs = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ provider: req.user.id })
      .populate('service')
      .populate('customer', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: bookings.length, data: bookings });
  } catch (err) {
    next(err);
  }
};

// Get a single booking by ID
exports.getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('service')
      .populate('customer', 'name email phone')
      .populate('provider', 'name email');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Ensure the requester is the customer, provider, or admin
    const userId = req.user.id.toString();
    const isCustomer = booking.customer && booking.customer._id.toString() === userId;
    const isProvider = booking.provider && booking.provider._id.toString() === userId;
    const isAdmin = req.user.role === 'admin';

    if (!isCustomer && !isProvider && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this booking' });
    }

    res.status(200).json({ success: true, data: booking });
  } catch (err) {
    next(err);
  }
};

// Update booking status
exports.updateBookingStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    let booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const userId = req.user.id.toString();
    const isCustomer = booking.customer && booking.customer.toString() === userId;
    const isProvider = booking.provider && booking.provider.toString() === userId;
    const isAdmin = req.user.role === 'admin';

    // Customers can only cancel their own bookings
    if (isCustomer && status !== 'cancelled') {
      return res.status(403).json({ success: false, message: 'Customers can only cancel bookings' });
    }

    if (!isCustomer && !isProvider && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this booking' });
    }

    booking.status = status;
    await booking.save();

    res.status(200).json({ success: true, data: booking });
  } catch (err) {
    next(err);
  }
};
