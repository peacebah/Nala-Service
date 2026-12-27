
const User = require("../models/User");

// ==========================================
// LIST ALL USERS
// ==========================================

const listUsers = async () => {
  return User.find()
    .select("-password -roles")
    .sort({ createdAt: -1 });
};

// ==========================================
// LIST PENDING PROVIDER REQUESTS
// ==========================================

const providerRequests = async () => {
  return User.find({
    providerRequestStatus: "pending",
    role: "customer",
  })
    .select("-password -roles")
    .sort({ createdAt: -1 });
};

// ==========================================
// CUSTOMER REQUESTS PROVIDER ACCESS
// ==========================================

async function requestProvider(userId) {
  const user = await User.findById(userId);

  if (!user) {
    throw new Error("User not found");
  }

  if (user.role === "admin") {
    throw new Error("Admin accounts cannot request provider access");
  }

  if (user.role === "provider") {
    throw new Error("You are already a provider");
  }

  if (user.providerRequestStatus === "pending") {
    throw new Error("Your provider request is already pending");
  }

  user.providerRequestStatus = "pending";

  await user.save();

  const safeUser = user.toObject();
  delete safeUser.password;
  delete safeUser.roles;

  return safeUser;
}

// ==========================================
// ADMIN APPROVES OR REJECTS PROVIDER REQUEST
// ==========================================

async function reviewProvider(id, approve) {
  const user = await User.findById(id);

  if (!user) {
    throw new Error("User not found");
  }

  // An administrator can never become a provider.
  if (user.role === "admin") {
    throw new Error("Administrator accounts cannot be changed into providers");
  }

  if (user.role !== "customer") {
    throw new Error("Only customer accounts can request provider access");
  }

  if (user.providerRequestStatus !== "pending") {
    throw new Error("This user has no pending provider request");
  }

  if (approve) {
    user.role = "provider";
    user.providerRequestStatus = "approved";
  } else {
    user.role = "customer";
    user.providerRequestStatus = "rejected";
  }

  await user.save();

  const safeUser = user.toObject();
  delete safeUser.password;
  delete safeUser.roles;

  return safeUser;
}

// ==========================================
// ADMIN UPDATES A USER
// ==========================================

async function updateUser(id, data, actingUser) {
  if (!actingUser || actingUser.role !== "admin") {
    throw new Error("Only an administrator can update users");
  }

  const user = await User.findById(id);

  if (!user) {
    throw new Error("User not found");
  }

  const isSelf =
    String(user._id) === String(actingUser._id);

  const isAdminAccount = user.role === "admin";

  // Never allow an administrator account to be deactivated.
  if (isAdminAccount && data.isActive === false) {
    throw new Error("Administrator accounts cannot be deactivated");
  }

  // Do not allow changes to an administrator's role.
  if (data.role !== undefined) {
    throw new Error("User roles cannot be changed through this endpoint");
  }

  // Only allow safe profile fields.
  const allowedFields = ["fullName", "email", "phone"];

  allowedFields.forEach((key) => {
    if (data[key] !== undefined) {
      if (typeof data[key] !== "string" || !data[key].trim()) {
        throw new Error(`${key} cannot be empty`);
      }

      user[key] =
        key === "email"
          ? data[key].trim().toLowerCase()
          : data[key].trim();
    }
  });

  // Only non-admin accounts can have their active status changed.
  if (!isAdminAccount && data.isActive !== undefined) {
    if (typeof data.isActive !== "boolean") {
      throw new Error("Invalid account status");
    }

    user.isActive = data.isActive;
  }

  await user.save();

  const safeUser = user.toObject();
  delete safeUser.password;
  delete safeUser.roles;

  return safeUser;
}

// ==========================================
// ADMIN DELETES A USER
// ==========================================

async function deleteUser(id, actingUser) {
  if (!actingUser || actingUser.role !== "admin") {
    throw new Error("Only an administrator can delete users");
  }

  const user = await User.findById(id);

  if (!user) {
    throw new Error("User not found");
  }

  // Never delete an administrator account.
  if (user.role === "admin") {
    throw new Error("Administrator accounts cannot be deleted");
  }

  if (String(user._id) === String(actingUser._id)) {
    throw new Error("You cannot delete your own account");
  }

  await user.deleteOne();

  return {
    message: "User deleted successfully",
  };
}

// ==========================================
// EXPORT SERVICES
// ==========================================

module.exports = {
  listUsers,
  providerRequests,
  requestProvider,
  reviewProvider,
  updateUser,
  deleteUser,
};
