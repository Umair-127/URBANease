const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a service name'],
    trim: true,
  },
  category: {
    type: String,
    required: [true, 'Please select a category'],
    enum: ['Cleaning', 'Electrical', 'Plumbing', 'Pest Control', 'Carpentry'],
  },
  price: {
    type: Number,
    required: [true, 'Please add a price'],
  },
  duration: {
    type: String,
    default: '60 min',
  },
  description: {
    type: String,
    required: [true, 'Please add a description'],
  },
  image: {
    type: String,
    default: '',
  },
  rating: {
    type: Number,
    default: 4.5,
  },
  reviewCount: {
    type: Number,
    default: 0,
  },
  popular: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Service', serviceSchema);
