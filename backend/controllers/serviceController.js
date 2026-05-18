const Service = require("../models/Service");

// ➕ Create Service (Admin)
const createService = async (req, res) => {
  try {
    const { title, description, category, price, icon, available, location } = req.body;

    const imagePath = req.file ? `/uploads/${req.file.filename}` : "";

    const service = await Service.create({
      title,
      description,
      category,
      price,
      icon,
      image: imagePath,
      location: location || "",
      available: available === "true" || available === true,
    });

    res.status(201).json(service);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// 📄 Get All Services (Public)
const getServices = async (req, res) => {
  try {
    const filter = { available: true };

    // Support category filter
    if (req.query.category) {
      filter.category = req.query.category;
    }

    // Support text search across title, description, and category
    if (req.query.search) {
      const searchRegex = { $regex: req.query.search, $options: "i" };
      filter.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { category: searchRegex },
      ];
    }

    // Support location filter
    // Services with no location set are treated as "available everywhere"
    // Only services with a specific non-matching location are excluded
    if (req.query.location) {
      const locationConditions = [
        { location: { $regex: req.query.location, $options: "i" } }, // matches the searched location
        { location: "" },       // no location set → available everywhere
        { location: null },     // null location → available everywhere
        { location: { $exists: false } }, // field missing → available everywhere
      ];

      // If we already have $or from the search filter, we need to use $and to combine them
      if (filter.$or) {
        const searchOr = filter.$or;
        delete filter.$or;
        filter.$and = [
          { $or: searchOr },
          { $or: locationConditions },
        ];
      } else {
        filter.$or = locationConditions;
      }
    }

    const services = await Service.find(filter);
    res.json({ success: true, count: services.length, data: services });
  } catch {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// 📄 Get Single Service by ID (Public)
const getServiceById = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ success: false, message: "Service not found" });
    }
    res.json({ success: true, data: service });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// 📄 Get All Services (Admin)
const getAllServices = async (_req, res) => {
  try {
    const services = await Service.find();
    res.json(services);
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};

// ✏️ Update Service (Admin)
const updateService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({ message: "Service not found" });
    }

    service.title = req.body.title ?? service.title;
    service.description = req.body.description ?? service.description;
    service.category = req.body.category ?? service.category;
    service.price = req.body.price ?? service.price;
    service.icon = req.body.icon ?? service.icon;
    service.location = req.body.location ?? service.location;

    if (req.body.available !== undefined) {
      service.available = req.body.available === "true" || req.body.available === true;
    }

    if (req.file) {
      service.image = `/uploads/${req.file.filename}`;
    }

    await service.save();

    res.json(service);
  } catch {
    res.status(500).json({ message: "Update failed" });
  }
};

// ❌ Delete Service (Admin)
const deleteService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({ message: "Service not found" });
    }

    await service.deleteOne();

    res.json({ message: "Service deleted" });
  } catch {
    res.status(500).json({ message: "Delete failed" });
  }
};

module.exports = {
  createService,
  getServices,
  getServiceById,
  getAllServices,
  updateService,
  deleteService,
};