import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import '../styles/Welcome.css';

export default function Welcome() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="welcome-container">
      <nav className="welcome-nav">
        <div className="nav-content">
          <div className="logo">MyApp</div>
          <div className="nav-actions">
            <span className="user-name">👤 {user?.username}</span>
            <button
              onClick={() => navigate('/config-notificaciones')}
              className="btn btn-secondary"
              style={{ marginRight: '0.5rem' }}
            >
              Notificaciones
            </button>
            <button onClick={handleLogout} className="btn btn-logout">
              Cerrar Sesión
            </button>
          </div>
        </div>
      </nav>

      <main className="welcome-main">
        <div className="welcome-hero">
          <h1>¡Bienvenido, {user?.username}!</h1>
          <p className="welcome-subtitle">
            Has iniciado sesión correctamente con autenticación 2FA
          </p>
        </div>

        <div className="welcome-stats">
          <div className="stat-card">
            <div className="stat-icon">👤</div>
            <div className="stat-content">
              <h3>Perfil</h3>
              <p>{user?.username}</p>
              <small>{user?.email || 'No email'}</small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">🔒</div>
            <div className="stat-content">
              <h3>Seguridad</h3>
              <p>2FA Activo</p>
              <small>Autenticación de dos factores</small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">✅</div>
            <div className="stat-content">
              <h3>Estado</h3>
              <p>Sesión Activa</p>
              <small>Conectado mediante SSO</small>
            </div>
          </div>
        </div>

        <div className="welcome-actions">
          <div className="action-card">
            <h3>🎯 Próximos Pasos</h3>
            <ul>
              <li>Explora las funcionalidades del sistema</li>
              <li>Configura tu perfil personal</li>
              <li>Revisa la documentación disponible</li>
            </ul>
          </div>

          <div className="action-card">
            <h3>📊 Dashboard</h3>
            <p>Accede a tus estadísticas y métricas principales</p>
            <button className="btn btn-primary">Ver Dashboard</button>
          </div>
        </div>
      </main>

      <footer className="welcome-footer">
        <p>&copy; 2026 MyApp. Todos los derechos reservados.</p>
      </footer>
    </div>
  );
}
