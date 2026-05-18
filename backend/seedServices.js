const mongoose = require("mongoose");
require("dotenv").config();

const Service = require("./models/Service");

const services = [
  {
    title: "Pipe & Tap Repair",
    description: "Expert plumbers for leaking taps, pipe repairs, and drainage solutions",
    category: "Plumbing",
    price: 399,
    location: "",
  },
  {
    title: "Full Home Wiring",
    description: "Certified electricians for wiring, switchboard, and MCB installations",
    category: "Electrical",
    price: 599,
    location: "",
  },
  {
    title: "Deep Home Cleaning",
    description: "Professional deep cleaning for homes — kitchen, bathroom, and living areas",
    category: "Cleaning",
    price: 799,
    location: "",
  },
  {
    title: "AC Service & Repair",
    description: "AC gas refill, deep cleaning, and compressor repair by certified technicians",
    category: "AC Repair",
    price: 699,
    location: "",
  },
  {
    title: "Interior Painting",
    description: "Premium interior and exterior painting with Asian Paints and Berger",
    category: "Painting",
    price: 1499,
    location: "",
  },
  {
    title: "Pest Control Treatment",
    description: "Cockroach, termite, and mosquito treatment for homes and offices",
    category: "Pest Control",
    price: 899,
    location: "",
  },
  {
    title: "Furniture Repair",
    description: "Carpentry services — door fitting, shelf installation, and furniture repair",
    category: "Carpentry",
    price: 499,
    location: "",
  },
  {
    title: "Garden Landscaping",
    description: "Garden design, lawn mowing, and outdoor plant maintenance",
    category: "Landscaping",
    price: 999,
    location: "",
  },
  {
    title: "CCTV Installation",
    description: "HD CCTV camera installation with mobile monitoring setup",
    category: "Security",
    price: 1299,
    location: "",
  },
  {
    title: "General Home Repairs",
    description: "Handyman services for minor home repairs, wall mounting, and assembly",
    category: "Home Repairs",
    price: 349,
    location: "",
  },
];

async function seedData() {
  try {
    console.log("Connecting to DB...");
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected!");

    await Service.deleteMany();
    console.log("Old data deleted");

    await Service.insertMany(services);
    console.log("✅ " + services.length + " services inserted successfully");

    process.exit();
  } catch (error) {
    console.error("❌ Error:", error.message);
    process.exit(1);
  }
}

seedData();