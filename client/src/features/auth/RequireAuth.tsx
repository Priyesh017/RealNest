import React from 'react';
import { Navigate, useLocation } from '@tanstack/react-router';
import { useAuth } from './AuthProvider';
import { Spinner } from '../../components/ui/Spinner';

interface RequireAuthProps {
  children: React.ReactNode;
}

export function RequireAuth({ children }: RequireAuthProps) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <Spinner size={40} />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" search={{ redirect: location.pathname }} />;
  }

  // Block pending sellers from entering any protected dashboard
  if (user?.role === 'PENDING_SELLER' || user?.status === 'PENDING') {
    return <Navigate to="/login" search={{ pending: 'true' }} />;
  }

  // Redirect admin to admin dashboard if they try to access seller pages
  if (user?.role === 'ADMIN') {
    return <Navigate to="/admin" />;
  }

  return <>{children}</>;
}
