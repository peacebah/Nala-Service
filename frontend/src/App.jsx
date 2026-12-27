
import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Services from "./pages/Services";
import Booking from "./pages/Booking";

import CustomerDashboard from "./pages/CustomerDashboard";
import ProviderDashboard from "./pages/ProviderDashboard";
import AdminDashboard from "./pages/AdminDashboard";

import ProviderServices from "./pages/ProviderServices";
import ProviderBookings from "./pages/ProviderBookings";

// Public layout
function PublicLayout({ children }) {
  return (
    <>
      <Navbar />
      {children}
      <Footer />
    </>
  );
}

// Redirect users to their own dashboard
function RoleRedirect({ user }) {
  switch (user?.role) {
    case "admin":
      return <Navigate to="/admin/dashboard" replace />;

    case "provider":
      return <Navigate to="/provider/dashboard" replace />;

    case "customer":
      return <Navigate to="/customer/dashboard" replace />;

    default:
      return <Navigate to="/login" replace />;
  }
}

// Protected route
function ProtectedRoute({ allowedRoles, children }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Use only the primary role
  if (!allowedRoles.includes(user.role)) {
    return <RoleRedirect user={user} />;
  }

  return children;
}

// Main application
function App() {
  return (
    <Routes>
      {/* Public pages */}
      <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
      <Route path="/login" element={<PublicLayout><Login /></PublicLayout>} />
      <Route path="/register" element={<PublicLayout><Register /></PublicLayout>} />
      <Route path="/services" element={<PublicLayout><Services /></PublicLayout>} />

      {/* Customer pages */}
      <Route
        path="/book/:id"
        element={
          <ProtectedRoute allowedRoles={["customer"]}>
            <Booking />
          </ProtectedRoute>
        }
      />

      <Route
        path="/customer/dashboard"
        element={
          <ProtectedRoute allowedRoles={["customer"]}>
            <CustomerDashboard />
          </ProtectedRoute>
        }
      />

      {/* Provider pages */}
      <Route
        path="/provider/dashboard"
        element={
          <ProtectedRoute allowedRoles={["provider"]}>
            <ProviderDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/provider/services"
        element={
          <ProtectedRoute allowedRoles={["provider"]}>
            <ProviderServices />
          </ProtectedRoute>
        }
      />

      <Route
        path="/provider/bookings"
        element={
          <ProtectedRoute allowedRoles={["provider"]}>
            <ProviderBookings />
          </ProtectedRoute>
        }
      />

      {/* Admin pages */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      {/* Unknown pages */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
