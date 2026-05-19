import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Verify2FA from './pages/Verify2FA';
import Welcome from './pages/Welcome';
import Notes from './pages/Notes';
import NotificationSettings from './pages/NotificationSettings';
import './App.css';

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Cargando...</p>
      </div>
    );
  }

  return (
    <Routes>
      <Route 
        path="/login" 
        element={user ? <Navigate to="/welcome" replace /> : <Login />} 
      />
      <Route 
        path="/register" 
        element={user ? <Navigate to="/welcome" replace /> : <Register />} 
      />
      <Route 
        path="/verify-2fa" 
        element={<Verify2FA />} 
      />
      <Route 
        path="/welcome" 
        element={
          <ProtectedRoute>
            <Welcome />
          </ProtectedRoute>
        } 
      />
      <Route
        path="/config-notificaciones"
        element={
          <ProtectedRoute>
            <NotificationSettings />
          </ProtectedRoute>
        }
      />
      <Route 
        path="/notas" 
        element={
          <ProtectedRoute>
            <Notes />
          </ProtectedRoute>
        }
      />
      <Route 
        path="/" 
        element={<Home />} 
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  const basePath = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');

  return (
    <Router basename={basePath}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}

export default App;
