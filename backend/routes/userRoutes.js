const router = require("express").Router();

const userController = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");

// Authenticated user: view own profile only
router.get("/me", protect, userController.getProfile);

module.exports = router;