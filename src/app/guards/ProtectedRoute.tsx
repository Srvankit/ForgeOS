import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';

interface ProtectedRouteProps {
  children: ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const token = localStorage.getItem('forgeos.accessToken');

  if (!token) {
    return <Navigate to={ROUTES.signIn} replace />;
  }

  return <>{children}</>;
}   