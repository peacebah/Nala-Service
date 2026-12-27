
const User = require("../models/User");
const jwt = require("jsonwebtoken");

// ==========================================
// REGISTER
// Every new account must be a customer.
// ==========================================

async function register(data) {
  const fullName = data.fullName?.trim();
  const email = data.email?.trim().toLowerCase();
  const phone = data.phone?.trim();
  const password = data.password;

  if (!fullName || !email || !phone || !password) {
    throw new Error("Please provide all required fields.");
  }

  if (typeof password !== "string" || password.length < 6) {
    throw new Error("Password must contain at least 6 characters.");
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Please provide a valid email address.");
  }

  // Prevent duplicate email accounts.
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new Error("An account with this email already exists.");
  }

  // Never accept a role supplied by the frontend.
  const user = await User.create({
    fullName,
    email,
    phone,
    password,
    role: "customer",
    providerRequestStatus: "none",
    isActive: true,
  });

  const safeUser = user.toObject();

  delete safeUser.password;
  delete safeUser.roles;

  return safeUser;
}

// ==========================================
// LOGIN
// ==========================================

async function login(email, password) {
  if (!email || !password) {
    throw new Error("Please enter your email and password.");
  }

  const normalizedEmail = String(email).trim().toLowerCase();

  const user = await User.findOne({
    email: normalizedEmail,
  });

  if (!user) {
    throw new Error("Invalid email or password.");
  }

  const passwordMatches = await user.comparePassword(
    String(password)
  );

  if (!passwordMatches) {
    throw new Error("Invalid email or password.");
  }

  if (!user.isActive) {
    throw new Error("Your account is inactive.");
  }

  if (!process.env.JWT_SECRET) {
    throw new Error("JWT configuration is missing.");
  }

  const token = jwt.sign(
    { id: user._id },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  const safeUser = user.toObject();

  delete safeUser.password;
  delete safeUser.roles;

  return {
    token,
    user: safeUser,
  };
}

module.exports = {
  register,
  login,
};
