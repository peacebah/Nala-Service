
import {
  createContext,
  useContext,
  useMemo,
  useState,
} from "react";

const AuthContext = createContext(null);

const ALLOWED_ROLES = ["admin", "provider", "customer"];

// Keep only the primary role
function normalizeUser(account) {
  if (!account || !ALLOWED_ROLES.includes(account.role)) {
    return null;
  }

  return {
    ...account,
    roles: [account.role],
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("user");

      if (!savedUser) return null;

      const account = normalizeUser(JSON.parse(savedUser));

      if (!account) {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        return null;
      }

      localStorage.setItem("user", JSON.stringify(account));
      return account;
    } catch {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      return null;
    }
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem("token");
  });

  // Login
  const login = (userData, authToken) => {
    const account = authToken
      ? userData
      : userData?.user;

    const accessToken = authToken || userData?.token;

    if (!account || !accessToken) {
      throw new Error("User information or login token is missing.");
    }

    const cleanUser = normalizeUser(account);

    if (!cleanUser) {
      throw new Error("Invalid account role. Contact the administrator.");
    }

    setUser(cleanUser);
    setToken(accessToken);

    localStorage.setItem("user", JSON.stringify(cleanUser));
    localStorage.setItem("token", accessToken);
  };

  // Logout
  const logout = () => {
    setUser(null);
    setToken(null);

    localStorage.removeItem("user");
    localStorage.removeItem("token");
  };

  const value = useMemo(
    () => ({
      user,
      token,
      login,
      logout,
      isAuthenticated: Boolean(user && token),
      role: user?.role || null,
    }),
    [user, token]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
