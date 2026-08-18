import React, { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(() => {
    const token = localStorage.getItem('hms_token');
    const userStr = localStorage.getItem('hms_user');
    return {
      token: token || null,
      user: userStr ? JSON.parse(userStr) : null,
    };
  });

  const login = (data) => {
    const user = {
      role: data.role,
      name: data.name,
      mobileNumber: data.mobileNumber,
      userId: data.userId,
    };
    localStorage.setItem('hms_token', data.token);
    localStorage.setItem('hms_user', JSON.stringify(user));
    setAuth({
      token: data.token,
      user,
    });
  };

  const logout = () => {
    localStorage.removeItem('hms_token');
    localStorage.removeItem('hms_user');
    setAuth({ token: null, user: null });
  };

  return (
    <AuthContext.Provider value={{ auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
