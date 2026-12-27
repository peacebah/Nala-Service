
const mongoose = require("mongoose");
const bookingService = require("../services/bookingService");

// Get the user's primary role.
const getRole = (user) => user?.role;

// Validate MongoDB IDs.
const isValidBookingId = (id) =>
  mongoose.isValidObjectId(id);

// Return an appropriate HTTP status for errors.
const getErrorStatus = (error) => {
  const message = error.message || "";

  if (message.includes("not found")) return 404;

  if (
    message.includes("not authorized") ||
    message.includes("not allowed") ||
    message.includes("Only administrators") ||
    message.includes("Only customers") ||
    message.includes("You can only") ||
    message.includes("Customers can only") ||
    message.includes("You are not allowed")
  ) {
    return 403;
  }

  return 400;
};

// CREATE BOOKING
// Only customers can create bookings.
const createBooking = async (req, res) => {
  try {
    if (getRole(req.user) !== "customer") {
      return res.status(403).json({
        message: "Only customers can create bookings.",
      });
    }

    const booking = await bookingService.createBooking(
      req.body,
      req.user._id
    );

    return res.status(201).json({
      message: "Booking created successfully.",
      booking,
    });
  } catch (error) {
    return res.status(getErrorStatus(error)).json({
      message: error.message,
    });
  }
};

// GET BOOKINGS
// Each role receives only its permitted bookings.
const getBookings = async (req, res) => {
  try {
    const role = getRole(req.user);
    let bookings;

    if (role === "admin") {
      bookings = await bookingService.getAllBookings();
    } else if (role === "provider") {
      bookings = await bookingService.getProviderBookings(
        req.user._id
      );
    } else if (role === "customer") {
      bookings = await bookingService.getCustomerBookings(
        req.user._id
      );
    } else {
      return res.status(403).json({
        message: "Access denied.",
      });
    }

    return res.status(200).json(bookings);
  } catch (error) {
    return res.status(500).json({
      message: error.message || "Unable to retrieve bookings.",
    });
  }
};

// GET BOOKING BY ID
// Users can only access bookings they are permitted to view.
const getBookingById = async (req, res) => {
  try {
    if (!isValidBookingId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid booking ID.",
      });
    }

    const booking = await bookingService.getBookingById(
      req.params.id
    );

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found.",
      });
    }

    const role = getRole(req.user);

    const customerOwnsBooking =
      String(booking.customer?._id || booking.customer) ===
      String(req.user._id);

    const providerOwnsBooking =
      String(booking.provider?._id || booking.provider) ===
      String(req.user._id);

    const allowed =
      role === "admin" ||
      (role === "customer" && customerOwnsBooking) ||
      (role === "provider" && providerOwnsBooking);

    if (!allowed) {
      return res.status(403).json({
        message: "You are not allowed to view this booking.",
      });
    }

    return res.status(200).json(booking);
  } catch (error) {
    return res.status(500).json({
      message: error.message || "Unable to retrieve booking.",
    });
  }
};

// UPDATE BOOKING
// Admin, assigned provider and booking owner have different permissions.
const updateBooking = async (req, res) => {
  try {
    if (!isValidBookingId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid booking ID.",
      });
    }

    const role = getRole(req.user);

    if (!["admin", "provider", "customer"].includes(role)) {
      return res.status(403).json({
        message: "You are not authorized to update bookings.",
      });
    }

    if (
      !req.body ||
      typeof req.body !== "object" ||
      Array.isArray(req.body)
    ) {
      return res.status(400).json({
        message: "Invalid booking update data.",
      });
    }

    // The service checks ownership and permitted status transitions.
    const updatedBooking = await bookingService.updateBooking(
      req.params.id,
      req.body,
      req.user
    );

    return res.status(200).json({
      message: "Booking updated successfully.",
      booking: updatedBooking,
    });
  } catch (error) {
    return res.status(getErrorStatus(error)).json({
      message: error.message || "Unable to update booking.",
    });
  }
};

// DELETE BOOKING
// Only administrators can delete bookings.
const deleteBooking = async (req, res) => {
  try {
    if (getRole(req.user) !== "admin") {
      return res.status(403).json({
        message: "Only administrators can delete bookings.",
      });
    }

    if (!isValidBookingId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid booking ID.",
      });
    }

    const result = await bookingService.deleteBooking(
      req.params.id,
      req.user
    );

    return res.status(200).json(result);
  } catch (error) {
    return res.status(getErrorStatus(error)).json({
      message: error.message || "Unable to delete booking.",
    });
  }
};

module.exports = {
  createBooking,
  getBookings,
  getBookingById,
  updateBooking,
  deleteBooking,
};
