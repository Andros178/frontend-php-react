import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Notes() {
  const { user, logout } = useAuth();
  const [notes, setNotes] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const hasFetchedRef = useRef(false);
  const navigate = useNavigate();

  const resolveApiBaseUrl = () => {
    const reverseProxyDefault = `${window.location.origin}/php-front/api`;
    const directContainerDefault = `${window.location.protocol}//${window.location.hostname}:8087/api`;
    const dynamicDefault = window.location.port === '8088' ? directContainerDefault : reverseProxyDefault;
    const raw = (import.meta.env.VITE_API_URL || dynamicDefault).replace(/\/$/, '');
    return raw.endsWith('/api') ? raw : `${raw}/api`;
  };

  useEffect(() => {
    if (hasFetchedRef.current) return;
    hasFetchedRef.current = true;

    const API_URL = resolveApiBaseUrl();
    fetch(`${API_URL}/notas`, { credentials: 'include' })
      .then(async (res) => {
        if (res.status === 401) {
          setError('No autorizado');
          return;
        }
        const data = await res.json();
        if (data.success) {
          setNotes(data.notas || []);
          setRoles(data.roles || []);
        } else {
          setError(data.error || 'Error al cargar notas');
        }
      })
      .catch((e) => setError(e.message || 'Error de red'))
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  if (loading) {
    return <p>Cargando notas...</p>;
  }

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <h1>Notas (PHP)</h1>
        <div>
          <span style={{ marginRight: '1rem' }}>
            Usuario: {user?.username} {roles.length ? `(roles: ${roles.join(', ')})` : ''}
          </span>
          <button onClick={handleLogout}>Cerrar sesión</button>
        </div>
      </div>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      <ul>
        {notes.map((n) => (
          <li key={n.id} style={{ marginBottom: '1rem', border: '1px solid #ddd', padding: '0.75rem' }}>
            <strong>{n.titulo}</strong>
            <p>{n.contenido}</p>
            {n.requiredRoles && n.requiredRoles.length > 0 && (
              <small>Visible para roles: {n.requiredRoles.join(', ')}</small>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
