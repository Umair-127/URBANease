/**
 * UrbanEase — Database Seed Script
 * Run: node src/seed.js
 *
 * Seeds:
 *  - 8 sample services
 *  - 3 test users (customer, provider, admin)
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const Service = require('./models/Service');
const User = require('./models/User');

const services = [
  {
    name: 'Premium Home Cleaning',
    category: 'Cleaning',
    price: 1499,
    duration: '4 hrs',
    description: 'Deep cleaning of all rooms including bathroom and kitchen. Uses professional grade equipment and safe chemicals.',
    rating: 4.8,
    reviewCount: 124,
    popular: true,
  },
  {
    name: 'Bathroom Deep Cleaning',
    category: 'Cleaning',
    price: 699,
    duration: '2 hrs',
    description: 'Thorough deep cleaning of bathrooms — tiles, fixtures, and sanitization.',
    rating: 4.8,
    reviewCount: 112,
    popular: false,
  },
  {
    name: 'AC Service & Repair',
    category: 'Electrical',
    price: 499,
    duration: '90 min',
    description: 'Complete AC servicing including filter cleaning, gas check, and performance tune-up.',
    rating: 4.7,
    reviewCount: 89,
    popular: true,
  },
  {
    name: 'Washing Machine Repair',
    category: 'Electrical',
    price: 349,
    duration: '1 hr',
    description: 'Diagnosis and repair for all major washing machine brands.',
    rating: 4.5,
    reviewCount: 77,
    popular: false,
  },
  {
    name: 'Fix Leaking Pipes',
    category: 'Plumbing',
    price: 299,
    duration: '60 min',
    description: 'Quick and effective repair of leaking pipes and fixtures by licensed plumbers.',
    rating: 4.9,
    reviewCount: 204,
    popular: true,
  },
  {
    name: 'Clogged Drain Fixing',
    category: 'Plumbing',
    price: 399,
    duration: '90 min',
    description: 'Professional drain cleaning and unclogging services for kitchen and bathroom drains.',
    rating: 4.8,
    reviewCount: 156,
    popular: false,
  },
  {
    name: 'Pest Control - 2BHK',
    category: 'Pest Control',
    price: 999,
    duration: '2 hrs',
    description: 'Comprehensive pest control treatment covering cockroaches, ants, bed bugs, and more.',
    rating: 4.6,
    reviewCount: 56,
    popular: false,
  },
  {
    name: 'Carpenter Visit',
    category: 'Carpentry',
    price: 199,
    duration: 'TBD',
    description: 'Expert carpenter for furniture assembly, repairs, and custom woodwork.',
    rating: 4.3,
    reviewCount: 34,
    popular: false,
  },
];

const users = [
  {
    name: 'Test Customer',
    email: 'customer@urbanease.com',
    password: 'Customer@123',
    role: 'customer',
  },
  {
    name: 'Test Provider',
    email: 'provider@urbanease.com',
    password: 'Provider@123',
    role: 'provider',
  },
  {
    name: 'Admin User',
    email: 'admin@urbanease.com',
    password: 'Admin@123',
    role: 'admin',
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Service.deleteMany({});
    await User.deleteMany({});
    console.log('🧹 Cleared existing services and users');

    // Seed services
    const createdServices = await Service.insertMany(services);
    console.log(`🛠️  Seeded ${createdServices.length} services`);

    // Seed users (passwords hashed via pre-save hook by creating individually)
    for (const u of users) {
      await User.create(u);
    }
    console.log(`👥 Seeded ${users.length} users`);

    console.log('\n========================================');
    console.log('✅ Database seeded successfully!');
    console.log('========================================');
    console.log('\n📋 Test Credentials:');
    console.log('  Customer → customer@urbanease.com / Customer@123');
    console.log('  Provider → provider@urbanease.com / Provider@123');
    console.log('  Admin    → admin@urbanease.com    / Admin@123');
    console.log('========================================\n');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
}

seed();
