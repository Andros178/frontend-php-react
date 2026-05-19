import { Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { user, loading, hasCheckedAuth } = useAuth();
  const [gracePeriod, setGracePeriod] = useState(true);

  // Evita un redirect inmediato mientras se resuelve la primera comprobación
  useEffect(() => {
    const timer = setTimeout(() => setGracePeriod(false), 400);
    return () => clearTimeout(timer);
  }, []);

  if (loading || gracePeriod || !hasCheckedAuth) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Cargando...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
