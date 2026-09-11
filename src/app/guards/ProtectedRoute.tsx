import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';

interface ProtectedRouteProps {
  children: ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const isLoggedOut = localStorage.getItem('forgeos.loggedOut') === 'true';
  const token = localStorage.getItem('forgeos.accessToken');

  if (isLoggedOut && !token) {
    return <Navigate to={ROUTES.signIn} replace />;
  }

  // If first time visiting, seed demo user
  if (!token) {
    localStorage.setItem('forgeos.accessToken', 'forge_demo_token');
    if (!localStorage.getItem('forgeos.user')) {
      localStorage.setItem(
        'forgeos.user',
        JSON.stringify({ name: 'Maya Chen', email: 'maya@velorix.com', role: 'Admin' })
      );
    }
  }

  return <>{children}</>;
}   