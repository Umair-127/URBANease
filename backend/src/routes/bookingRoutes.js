const express = require('express');
const {
  createBooking,
  getCustomerBookings,
  getProviderJobs,
  getBookingById,
  updateBookingStatus,
} = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

/**
 * @swagger
 * /api/bookings:
 *   post:
 *     summary: Create a new booking
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [serviceId, date, time, address]
 *             properties:
 *               serviceId: { type: string }
 *               date: { type: string }
 *               time: { type: string }
 *               address: { type: string }
 *     responses:
 *       201:
 *         description: Created successfully
 */
router.post('/', protect, authorize('customer'), createBooking);

/**
 * @swagger
 * /api/bookings/customer:
 *   get:
 *     summary: Get current customer's bookings
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Success
 */
router.get('/customer', protect, authorize('customer', 'admin'), getCustomerBookings);

/**
 * @swagger
 * /api/bookings/provider:
 *   get:
 *     summary: Get current provider's jobs
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Success
 */
router.get('/provider', protect, authorize('provider', 'admin'), getProviderJobs);

/**
 * @swagger
 * /api/bookings/{id}:
 *   get:
 *     summary: Get a single booking by ID
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Success
 *       403:
 *         description: Not authorized
 *       404:
 *         description: Booking not found
 */
router.get('/:id', protect, getBookingById);

/**
 * @swagger
 * /api/bookings/{id}/status:
 *   patch:
 *     summary: Update booking status
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status: { type: string, enum: [pending, confirmed, in-progress, completed, cancelled] }
 *     responses:
 *       200:
 *         description: Success
 */
router.patch('/:id/status', protect, updateBookingStatus);

module.exports = router;
