const Booking = require("../models/Booking");
const Service = require("../models/Service");

// POST /api/bookings
const createBooking = async (req, res) => {
  try {
    const { serviceId, date, time, address, notes, paymentMethod } = req.body;

    const service = await Service.findById(serviceId);
    if (!service) {
      return res.status(404).json({ message: "Service not found" });
    }

    const scheduledAt = new Date(`${date} ${time}`);

    const booking = await Booking.create({
      user: req.user._id,
      service: serviceId,
      scheduledAt,
      address,
      notes: notes || "",
      amount: service.price + 99,
      paymentMethod: paymentMethod || "cod",
    });

    res.status(201).json({ success: true, data: booking });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// GET /api/bookings  (current user's bookings)
const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate("service", "title category price icon")
      .sort({ createdAt: -1 });
    res.json({ success: true, data: bookings });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/bookings/customer  (customer's bookings)
const getCustomerBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate("service", "title category price icon image")
      .sort({ createdAt: -1 });
    res.json({ success: true, count: bookings.length, data: bookings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/bookings/provider  (location-filtered bookings for this provider)
// Logic:
//   - Show pending bookings whose address contains the provider's city (case-insensitive)
//   - ALSO show bookings already assigned to this provider (any status)
//   - If provider has no city set, show all pending bookings (admin scenario)
const getProviderBookings = async (req, res) => {
  try {
    const providerCity = req.user.city ? req.user.city.trim() : "";

    let filter;
    if (providerCity) {
      filter = {
        $or: [
          // Pending bookings in provider's city (unassigned)
          {
            status: "pending",
            provider: null,
            address: { $regex: providerCity, $options: "i" },
          },
          // Bookings already assigned to this provider
          { provider: req.user._id },
        ],
      };
    } else {
      // Provider hasn't set a city — show all pending unassigned bookings
      filter = {
        $or: [
          { status: "pending", provider: null },
          { provider: req.user._id },
        ],
      };
    }

    const bookings = await Booking.find(filter)
      .populate("service", "title category price icon image")
      .populate("user", "name email phone")
      .sort({ createdAt: -1 });

    res.json({ success: true, count: bookings.length, data: bookings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/bookings/:id/accept  (provider accepts a job)
const acceptBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    if (booking.provider && booking.provider.toString() !== req.user._id.toString()) {
      return res.status(400).json({ message: "This job has already been accepted by another provider" });
    }

    booking.provider = req.user._id;
    booking.status = "confirmed";
    await booking.save();

    await booking.populate("service", "title category price");
    await booking.populate("user", "name email");

    res.json({ success: true, data: booking });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/bookings/all  (admin)
const getAllBookings = async (_req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("user", "name email")
      .populate("service", "title category")
      .populate("provider", "name email city")
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/bookings/:id  (single booking)
const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate("service", "title category price icon image")
      .populate("user", "name email")
      .populate("provider", "name email city");

    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    res.json({ success: true, data: booking });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/bookings/:id/status  (provider/admin)
const updateStatus = async (req, res) => {
  try {
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    if (!booking) return res.status(404).json({ message: "Booking not found" });
    res.json(booking);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// DELETE /api/bookings/:id
const cancelBooking = async (req, res) => {
  try {
    await Booking.findByIdAndDelete(req.params.id);
    res.json({ message: "Booking cancelled" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getCustomerBookings,
  getProviderBookings,
  acceptBooking,
  getBookingById,
  getAllBookings,
  updateStatus,
  cancelBooking,
};
