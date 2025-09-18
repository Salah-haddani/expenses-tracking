import React, { createContext, useState, useEffect, useContext } from "react";

// Create the context
const AuthContext = createContext();

// Create the context provider component
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load user data from localStorage on initial render
  useEffect(() => {
    const storedUserInfo = localStorage.getItem("userInfo");
    const storedToken = localStorage.getItem("userToken");

    if (storedUserInfo && storedToken) {
      setUser(JSON.parse(storedUserInfo));
      setToken(storedToken);
    }
    setLoading(false);
  }, []);

  // Login function to update state and localStorage
  const login = (userInfo, userToken) => {
    setUser(userInfo);
    setToken(userToken);
    localStorage.setItem("userInfo", JSON.stringify(userInfo));
    localStorage.setItem("userToken", userToken);
  };

  // Logout function to clear state and localStorage
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("userInfo");
    localStorage.removeItem("userToken");
    window.location.href = "/auth"; // Redirect to auth page on logout
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

// Custom hook to use the auth context
export const useAuth = () => {
  return useContext(AuthContext);
};
