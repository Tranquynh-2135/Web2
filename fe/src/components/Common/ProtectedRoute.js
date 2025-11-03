import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../utils/auth';

const ProtectedRoute = ({ children, role }) => {
  const { user, isAdmin } = useAuth();

  if (!user) return <Navigate to="/login" />;

  if (role === 'ADMIN' && !isAdmin) return <Navigate to="/user" />;

  return children;
};

export default ProtectedRoute;