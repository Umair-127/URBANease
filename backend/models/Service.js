const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    description: { type: String, required: true },

    category: {
      type: String,
      enum: [
        "Plumbing",
        "Electrical",
        "Cleaning",
        "AC Repair",
        "Painting",
        "Pest Control",
        "Carpentry",
        "Landscaping",
        "Home Repairs",
        "Security",
        "Other",
      ],
      required: true,
    },

    price: { type: Number, required: true },

    icon: { type: String, default: "🔧" },

    image: {
      type: String,
      default: "",
    },

    location: {
      type: String,
      default: "",
      trim: true,
    },

    available: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Service", serviceSchema);