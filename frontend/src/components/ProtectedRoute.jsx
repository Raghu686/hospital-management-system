import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { auth } = useContext(AuthContext);

  if (!auth.token || !auth.user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(auth.user.role)) {
    // Redirect to proper role dashboard
    switch (auth.user.role) {
      case 'ADMIN':
        return <Navigate to="/admin" replace />;
      case 'RECEPTIONIST':
        return <Navigate to="/receptionist" replace />;
      case 'DOCTOR':
        return <Navigate to="/doctor" replace />;
      case 'PATIENT':
        return <Navigate to="/patient" replace />;
      default:
        return <Navigate to="/login" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;
