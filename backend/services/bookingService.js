
const mongoose = require("mongoose");
const Booking = require("../models/Booking");
const Service = require("../models/Service");

const VALID_STATUSES = [
  "pending",
  "accepted",
  "rejected",
  "completed",
  "cancelled",
];

// Return only the information needed for booking displays.
const populate = (query) =>
  query
    .populate("customer", "fullName")
    .populate("provider", "fullName")
    .populate("service", "serviceName category price");

// CREATE BOOKING
async function createBooking(data, customerId) {
  if (!mongoose.isValidObjectId(customerId)) {
    throw new Error("Invalid customer account");
  }

  if (!data || !mongoose.isValidObjectId(data.service)) {
    throw new Error("Invalid service");
  }

  if (
    !data.bookingDate ||
    !data.bookingTime ||
    typeof data.bookingTime !== "string" ||
    !data.bookingTime.trim() ||
    typeof data.location !== "string" ||
    !data.location.trim()
  ) {
    throw new Error("Please provide booking date, time and location");
  }

  const bookingDate = new Date(data.bookingDate);

  if (Number.isNaN(bookingDate.getTime())) {
    throw new Error("Invalid booking date");
  }

  if (data.location.trim().length > 150) {
    throw new Error("Location cannot exceed 150 characters");
  }

  if (
    data.notes !== undefined &&
    typeof data.notes !== "string"
  ) {
    throw new Error("Booking notes must be text");
  }

  const notes = (data.notes || "").trim();

  if (notes.length > 500) {
    throw new Error("Notes cannot exceed 500 characters");
  }

  const service = await Service.findById(data.service);

  if (!service || !service.isAvailable) {
    throw new Error("Service is unavailable");
  }

  if (!service.provider) {
    throw new Error("This service has no assigned provider");
  }

  return Booking.create({
    customer: customerId,
    provider: service.provider,
    service: service._id,
    bookingDate,
    bookingTime: data.bookingTime.trim(),
    location: data.location.trim(),
    notes,
    price: service.price,
    status: "pending",
  });
}

// GET BOOKINGS
const getAllBookings = () =>
  populate(Booking.find()).sort({ createdAt: -1 });

const getCustomerBookings = (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new Error("Invalid customer ID");
  }

  return populate(Booking.find({ customer: id })).sort({
    createdAt: -1,
  });
};

const getProviderBookings = (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new Error("Invalid provider ID");
  }

  return populate(Booking.find({ provider: id })).sort({
    createdAt: -1,
  });
};

// GET BOOKING BY ID
const getBookingById = (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new Error("Invalid booking ID");
  }

  return populate(Booking.findById(id));
};

// UPDATE BOOKING
async function updateBooking(id, data, user) {
  if (!mongoose.isValidObjectId(id)) {
    throw new Error("Invalid booking ID");
  }

  if (
    !user ||
    !mongoose.isValidObjectId(user._id) ||
    !["admin", "provider", "customer"].includes(user.role)
  ) {
    throw new Error("You are not authorized to update bookings");
  }

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Invalid booking update data");
  }

  const booking = await Booking.findById(id);

  if (!booking) {
    throw new Error("Booking not found");
  }

  if (
    data.status !== undefined &&
    !VALID_STATUSES.includes(data.status)
  ) {
    throw new Error("Invalid booking status");
  }

  // ADMIN: Can manage allowed booking fields.
  if (user.role === "admin") {
    const allowedFields = [
      "status",
      "bookingDate",
      "bookingTime",
      "location",
      "notes",
    ];

    allowedFields.forEach((field) => {
      if (data[field] !== undefined) {
        booking[field] = data[field];
      }
    });

    if (
      data.bookingDate !== undefined &&
      Number.isNaN(new Date(data.bookingDate).getTime())
    ) {
      throw new Error("Invalid booking date");
    }

    if (
      data.bookingTime !== undefined &&
      (typeof data.bookingTime !== "string" ||
        !data.bookingTime.trim())
    ) {
      throw new Error("Invalid booking time");
    }

    if (data.location !== undefined) {
      if (
        typeof data.location !== "string" ||
        !data.location.trim() ||
        data.location.trim().length > 150
      ) {
        throw new Error("Invalid booking location");
      }

      booking.location = data.location.trim();
    }

    if (data.notes !== undefined) {
      if (
        typeof data.notes !== "string" ||
        data.notes.length > 500
      ) {
        throw new Error("Invalid booking notes");
      }

      booking.notes = data.notes.trim();
    }

    if (data.bookingTime !== undefined) {
      booking.bookingTime = data.bookingTime.trim();
    }
  }

  // PROVIDER: Can only manage bookings assigned to them.
  else if (
    user.role === "provider" &&
    String(booking.provider) === String(user._id)
  ) {
    const allowed =
      (booking.status === "pending" &&
        ["accepted", "rejected"].includes(data.status)) ||
      (booking.status === "accepted" &&
        data.status === "completed");

    if (!allowed) {
      throw new Error(
        "You can only accept or reject pending bookings, or complete accepted bookings"
      );
    }

    booking.status = data.status;
  }

  // CUSTOMER: Can only cancel their own pending or accepted bookings.
  else if (
    user.role === "customer" &&
    String(booking.customer) === String(user._id)
  ) {
    if (
      !["pending", "accepted"].includes(booking.status)
    ) {
      throw new Error(
        "Only pending or accepted bookings can be cancelled"
      );
    }

    if (data.status !== "cancelled") {
      throw new Error("Customers can only cancel their bookings");
    }

    booking.status = "cancelled";
  }

  // Any other user is denied.
  else {
    throw new Error("You are not allowed to update this booking");
  }

  await booking.save();

  return populate(Booking.findById(booking._id));
}

// DELETE BOOKING
async function deleteBooking(id, user) {
  if (!mongoose.isValidObjectId(id)) {
    throw new Error("Invalid booking ID");
  }

  if (!user || user.role !== "admin") {
    throw new Error("Only administrators can delete bookings");
  }

  const booking = await Booking.findById(id);

  if (!booking) {
    throw new Error("Booking not found");
  }

  await booking.deleteOne();

  return {
    message: "Booking deleted successfully",
  };
}

module.exports = {
  createBooking,
  getAllBookings,
  getCustomerBookings,
  getProviderBookings,
  getBookingById,
  updateBooking,
  deleteBooking,
};
