
const authService = require("../services/authService");
const userService = require("../services/userService");

// ==========================================
// REGISTER
// ==========================================

const register = async (req, res) => {
  try {
    const user = await authService.register(req.body);

    return res.status(201).json({
      message: "Registration successful",
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);

    return res.status(400).json({
      message: error.message || "Registration failed",
    });
  }
};

// ==========================================
// LOGIN
// ==========================================

const login = async (req, res) => {
  try {
    const result = await authService.login(
      req.body.email,
      req.body.password
    );

    return res.status(200).json(result);
  } catch (error) {
    console.error("Login error:", error);

    return res.status(401).json({
      message: error.message || "Login failed",
    });
  }
};

// ==========================================
// REQUEST PROVIDER ACCESS
// ==========================================

const requestProvider = async (req, res) => {
  try {
    const result = await userService.requestProvider(req.user._id);

    return res.status(200).json({
      message: "Provider access request submitted successfully",
      user: result,
    });
  } catch (error) {
    console.error("Provider request error:", error);

    return res.status(400).json({
      message: error.message || "Unable to submit provider request",
    });
  }
};

// ==========================================
// ADMIN: LIST USERS
// ==========================================

const getUsers = async (req, res) => {
  try {
    const users = await userService.listUsers();

    return res.status(200).json(users);
  } catch (error) {
    console.error("List users error:", error);

    return res.status(500).json({
      message: "Unable to retrieve users",
    });
  }
};

// ==========================================
// ADMIN: LIST PROVIDER REQUESTS
// ==========================================

const getProviderRequests = async (req, res) => {
  try {
    const requests = await userService.providerRequests();

    return res.status(200).json(requests);
  } catch (error) {
    console.error("Provider requests error:", error);

    return res.status(500).json({
      message: "Unable to retrieve provider requests",
    });
  }
};

// ==========================================
// ADMIN: APPROVE PROVIDER
// ==========================================

const approveProvider = async (req, res) => {
  try {
    const user = await userService.reviewProvider(
      req.params.id,
      true
    );

    return res.status(200).json({
      message: "Provider request approved successfully",
      user,
    });
  } catch (error) {
    console.error("Approve provider error:", error);

    return res.status(400).json({
      message: error.message || "Unable to approve provider",
    });
  }
};

// ==========================================
// ADMIN: REJECT PROVIDER
// ==========================================

const rejectProvider = async (req, res) => {
  try {
    const user = await userService.reviewProvider(
      req.params.id,
      false
    );

    return res.status(200).json({
      message: "Provider request rejected successfully",
      user,
    });
  } catch (error) {
    console.error("Reject provider error:", error);

    return res.status(400).json({
      message: error.message || "Unable to reject provider",
    });
  }
};

// ==========================================
// ADMIN: UPDATE USER
// ==========================================

const updateUser = async (req, res) => {
  try {
    const user = await userService.updateUser(
      req.params.id,
      req.body,
      req.user
    );

    return res.status(200).json({
      message: "User updated successfully",
      user,
    });
  } catch (error) {
    console.error("Update user error:", error);

    return res.status(400).json({
      message: error.message || "Unable to update user",
    });
  }
};

// ==========================================
// ADMIN: DELETE USER
// ==========================================

const deleteUser = async (req, res) => {
  try {
    const result = await userService.deleteUser(
      req.params.id,
      req.user
    );

    return res.status(200).json(result);
  } catch (error) {
    console.error("Delete user error:", error);

    return res.status(400).json({
      message: error.message || "Unable to delete user",
    });
  }
};

// ==========================================
// EXPORT CONTROLLERS
// ==========================================

module.exports = {
  register,
  login,
  requestProvider,
  getUsers,
  getProviderRequests,
  approveProvider,
  rejectProvider,
  updateUser,
  deleteUser,
};
