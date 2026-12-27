
const serviceService = require("../services/serviceService");

// GET AVAILABLE SERVICES (PUBLIC)
const getAllServices = async (req, res) => {
  try {
    const services = await serviceService.getAllServices();

    return res.status(200).json(services);
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

// ADMIN: VIEW ALL SERVICES
const getAllServicesForAdmin = async (req, res) => {
  try {
    if (req.user?.role !== "admin") {
      return res.status(403).json({
        message: "Admin access only.",
      });
    }

    const services = await serviceService.getAllServicesForAdmin();

    return res.status(200).json(services);
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

// PROVIDER: VIEW ALL OWN SERVICES, INCLUDING UNAVAILABLE
const getProviderServices = async (req, res) => {
  try {
    if (req.user?.role !== "provider") {
      return res.status(403).json({
        message: "Provider access only.",
      });
    }

    const services = await serviceService.getProviderServices(
      req.user._id
    );

    return res.status(200).json(services);
  } catch (error) {
    return res.status(400).json({
      message: error.message,
    });
  }
};

// GET SERVICE DETAILS
const getServiceById = async (req, res) => {
  try {
    const service = await serviceService.getServiceById(req.params.id);

    if (!service) {
      return res.status(404).json({
        message: "Service not found.",
      });
    }

    return res.status(200).json(service);
  } catch (error) {
    return res.status(400).json({
      message: error.message,
    });
  }
};

// PROVIDER: CREATE SERVICE
const createService = async (req, res) => {
  try {
    if (req.user?.role !== "provider") {
      return res.status(403).json({
        message: "Provider access only.",
      });
    }

    // Always assign the service to the logged-in provider.
    const serviceData = {
      ...req.body,
      provider: req.user._id,
    };

    const service = await serviceService.createService(serviceData);

    return res.status(201).json({
      message: "Service created successfully.",
      service,
    });
  } catch (error) {
    return res.status(400).json({
      message: error.message,
    });
  }
};

// PROVIDER: UPDATE OWN SERVICE
// ADMIN: UPDATE ANY SERVICE
const updateService = async (req, res) => {
  try {
    const role = req.user?.role;

    if (!["admin", "provider"].includes(role)) {
      return res.status(403).json({
        message: "You are not allowed to update services.",
      });
    }

    const updates = { ...req.body };

    // Prevent changing service ownership.
    delete updates.provider;

    const updatedService = await serviceService.updateService(
      req.params.id,
      updates,
      req.user
    );

    return res.status(200).json({
      message: "Service updated successfully.",
      service: updatedService,
    });
  } catch (error) {
    const status =
      error.message === "Service not found" ? 404 :
      error.message.includes("not allowed") ? 403 :
      400;

    return res.status(status).json({
      message: error.message,
    });
  }
};

// PROVIDER: DELETE OWN SERVICE
// ADMIN: DELETE ANY SERVICE
const deleteService = async (req, res) => {
  try {
    const role = req.user?.role;

    if (!["admin", "provider"].includes(role)) {
      return res.status(403).json({
        message: "You are not allowed to delete services.",
      });
    }

    const result = await serviceService.deleteService(
      req.params.id,
      req.user
    );

    return res.status(200).json(result);
  } catch (error) {
    const status =
      error.message === "Service not found" ? 404 :
      error.message.includes("not allowed") ? 403 :
      400;

    return res.status(status).json({
      message: error.message,
    });
  }
};

module.exports = {
  getAllServices,
  getAllServicesForAdmin,
  getProviderServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
};
