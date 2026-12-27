
const mongoose = require("mongoose");
const Service = require("../models/Service");

// Populate only information needed to identify the provider.
const populate = (query) => {
  return query.populate("provider", "fullName isActive role");
};

// GET AVAILABLE SERVICES (PUBLIC)
const getAllServices = () => {
  return populate(
    Service.find({ isAvailable: true })
  ).sort({ createdAt: -1 });
};

// ADMIN: GET ALL SERVICES
const getAllServicesForAdmin = () => {
  return populate(
    Service.find()
  ).sort({ createdAt: -1 });
};

// PROVIDER: GET ALL OWN SERVICES, INCLUDING UNAVAILABLE
const getProviderServices = (providerId) => {
  if (!mongoose.isValidObjectId(providerId)) {
    throw new Error("Invalid provider ID");
  }

  return populate(
    Service.find({ provider: providerId })
  ).sort({ createdAt: -1 });
};

// GET SERVICE BY ID
const getServiceById = (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new Error("Invalid service ID");
  }

  return populate(Service.findById(id));
};

// CREATE SERVICE
const createService = async (data) => {
  if (!data.provider || !mongoose.isValidObjectId(data.provider)) {
    throw new Error("A valid provider is required");
  }

  return Service.create(data);
};

// UPDATE SERVICE
async function updateService(id, data, user) {
  if (!mongoose.isValidObjectId(id)) {
    throw new Error("Invalid service ID");
  }

  const service = await Service.findById(id);

  if (!service) {
    throw new Error("Service not found");
  }

  const isAdmin = user?.role === "admin";
  const isOwner =
    user?.role === "provider" &&
    String(service.provider) === String(user._id);

  if (!isAdmin && !isOwner) {
    throw new Error("You are not allowed to update this service");
  }

  const allowedFields = [
    "serviceName",
    "category",
    "description",
    "location",
    "price",
    "phone",
    "isAvailable",
  ];

  allowedFields.forEach((field) => {
    if (data[field] !== undefined) {
      service[field] = data[field];
    }
  });

  await service.save();

  return populate(Service.findById(service._id));
}

// DELETE SERVICE
async function deleteService(id, user) {
  if (!mongoose.isValidObjectId(id)) {
    throw new Error("Invalid service ID");
  }

  const service = await Service.findById(id);

  if (!service) {
    throw new Error("Service not found");
  }

  const isAdmin = user?.role === "admin";
  const isOwner =
    user?.role === "provider" &&
    String(service.provider) === String(user._id);

  if (!isAdmin && !isOwner) {
    throw new Error("You are not allowed to delete this service");
  }

  await service.deleteOne();

  return {
    message: "Service deleted successfully",
  };
}

module.exports = {
  getAllServices,
  getAllServicesForAdmin,
  getProviderServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
};
