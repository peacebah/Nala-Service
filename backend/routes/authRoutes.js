
const router = require("express").Router();

const authController = require("../controllers/authController");
const { protect, authorize } = require("../middleware/authMiddleware");

// Public routes
router.post("/register", authController.register);
router.post("/login", authController.login);

// Customers can request provider access
router.post(
  "/request-provider-access",
  protect,
  authorize("customer"),
  authController.requestProvider
);

// Admin-only routes
router.get(
  "/users",
  protect,
  authorize("admin"),
  authController.getUsers
);

router.get(
  "/users/provider-requests",
  protect,
  authorize("admin"),
  authController.getProviderRequests
);

router.put(
  "/users/:id/approve-provider",
  protect,
  authorize("admin"),
  authController.approveProvider
);

router.put(
  "/users/:id/reject-provider",
  protect,
  authorize("admin"),
  authController.rejectProvider
);

router.put(
  "/users/:id",
  protect,
  authorize("admin"),
  authController.updateUser
);

router.delete(
  "/users/:id",
  protect,
  authorize("admin"),
  authController.deleteUser
);

module.exports = router;
