import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  loginUser,
  registerUser,
  refreshAccessToken,
} from "../api/auth.api.js";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [accessToken, setAccessToken] = useState(null);
  const [user, setUser] = useState(null);
  const [organization, setOrganization] = useState(null);
  const [role, setRole] = useState(null);

  const [loading, setLoading] = useState(true);

  const saveAuthData = (data) => {
    setAccessToken(data.accessToken);
    setUser(data.user);
    setOrganization(data.organization);
    setRole(data.role);
  };

  const login = async (credentials) => {
    const result = await loginUser(credentials);

    saveAuthData(result.data);

    return result.data;
  };

  const register = async (userData) => {
    const result = await registerUser(userData);

    saveAuthData(result.data);

    return result.data;
  };

  const refresh = async () => {
    const result = await refreshAccessToken();

    setAccessToken(result.data.accessToken);

    return result.data.accessToken;
  };

  const logout = () => {
    setAccessToken(null);
    setUser(null);
    setOrganization(null);
    setRole(null);
  };

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const result = await refreshAccessToken();

        setAccessToken(result.data.accessToken);
      } catch (error) {
        setAccessToken(null);
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        accessToken,
        user,
        organization,
        role,
        loading,
        login,
        register,
        refresh,
        logout,
        isAuthenticated: !!accessToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider",
    );
  }

  return context;
};