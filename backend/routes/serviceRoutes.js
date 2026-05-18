const express = require("express");
const multer = require("multer");
const path = require("path");
const router = express.Router();

const {
  getServices,
  getServiceById,
  getAllServices,
  createService,
  updateService,
  deleteService,
} = require("../controllers/serviceController");

const { protect, adminOnly } = require("../middleware/authMiddleware");

// Image upload storage
const storage = multer.diskStorage({
  destination: function (_req, _file, cb) {
    cb(null, "uploads/");
  },
  filename: function (_req, file, cb) {
    const uniqueName = Date.now() + "-" + file.originalname;
    cb(null, uniqueName);
  },
});

const upload = multer({ storage });

// Admin routes (must be before /:id to avoid matching "admin" as an id)
router.get("/admin", protect, adminOnly, getAllServices);

// Public routes
router.get("/", getServices);
router.get("/:id", getServiceById);

// image field name must be "image"
router.post("/", protect, adminOnly, upload.single("image"), createService);
router.put("/:id", protect, adminOnly, upload.single("image"), updateService);

router.delete("/:id", protect, adminOnly, deleteService);

module.exports = router;