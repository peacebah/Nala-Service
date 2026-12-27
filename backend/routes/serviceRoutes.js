
const router = require("express").Router();

const serviceController = require("../controllers/serviceController");
const { protect, authorize } = require("../middleware/authMiddleware");

// Public: view available services
router.get("/", serviceController.getAllServices);

// Admin: view all services
router.get(
  "/admin/all",
  protect,
  authorize("admin"),
  serviceController.getAllServicesForAdmin
);

// Provider: view all own services, including unavailable ones
router.get(
  "/provider/mine",
  protect,
  authorize("provider"),
  serviceController.getProviderServices
);

// Public: view one service
router.get("/:id", serviceController.getServiceById);

// Provider: create a service
router.post(
  "/",
  protect,
  authorize("provider"),
  serviceController.createService
);

// Provider (own services) or admin: update/delete
router.put(
  "/:id",
  protect,
  authorize("provider", "admin"),
  serviceController.updateService
);

router.delete(
  "/:id",
  protect,
  authorize("provider", "admin"),
  serviceController.deleteService
);

module.exports = router;
