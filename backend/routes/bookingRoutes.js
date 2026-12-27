
const router = require("express").Router();

const bookingController = require("../controllers/bookingController");
const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

// CUSTOMER: Create bookings.
router.post(
  "/",
  protect,
  authorize("customer"),
  bookingController.createBooking
);

// ADMIN, PROVIDER, CUSTOMER: View permitted bookings.
router.get(
  "/",
  protect,
  authorize("admin", "provider", "customer"),
  bookingController.getBookings
);

// ADMIN, PROVIDER, CUSTOMER: View permitted booking details.
router.get(
  "/:id",
  protect,
  authorize("admin", "provider", "customer"),
  bookingController.getBookingById
);

// ADMIN, PROVIDER, CUSTOMER: Update permitted booking information.
router.put(
  "/:id",
  protect,
  authorize("admin", "provider", "customer"),
  bookingController.updateBooking
);

// ADMIN ONLY: Delete bookings.
router.delete(
  "/:id",
  protect,
  authorize("admin"),
  bookingController.deleteBooking
);

module.exports = router;
