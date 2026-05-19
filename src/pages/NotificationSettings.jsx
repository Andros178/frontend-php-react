import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import '../styles/Auth.css';

export default function NotificationSettings() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [availableTypes, setAvailableTypes] = useState([]);
  const [selectedTypeId, setSelectedTypeId] = useState('');
  const [telegramInfo, setTelegramInfo] = useState({ registered: false, identifier: null, canSelectTelegram: false });
  const [telegramMessage, setTelegramMessage] = useState('');

  const hasFetchedRef = useRef(false);

  const resolveApiBaseUrl = () => {
    const reverseProxyDefault = `${window.location.origin}/php-front/api`;
    const directContainerDefault = `${window.location.protocol}//${window.location.hostname}:8087/api`;
    const dynamicDefault = window.location.port === '8088' ? directContainerDefault : reverseProxyDefault;
    const raw = (import.meta.env.VITE_API_URL || dynamicDefault).replace(/\/$/, '');
    return raw.endsWith('/api') ? raw : `${raw}/api`;
  };
  const API_URL = resolveApiBaseUrl();

  const fetchPreferences = async () => {
    setLoading(true);
    setError('');
    setSuccess('');
    setTelegramMessage('');
    try {
      const res = await fetch(`${API_URL}/notification/preferences`, {
        credentials: 'include',
      });
      if (res.status === 401) {
        setError('No autorizado');
        return;
      }
      const data = await res.json();
      if (data.error) {
        setError(data.error || 'Error al cargar preferencias');
        return;
      }
      setAvailableTypes(data.availableTypes || []);
      setSelectedTypeId(data.currentType?.id?.toString() || '');
      if (data.telegram) {
        setTelegramInfo({
          registered: !!data.telegram.registered,
          identifier: data.telegram.identifier ?? null,
          canSelectTelegram: !!data.telegram.canSelectTelegram,
        });
      }
    } catch (e) {
      setError(e.message || 'Error de red');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (hasFetchedRef.current) return;
    hasFetchedRef.current = true;
    fetchPreferences();
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!selectedTypeId) return;
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const res = await fetch(`${API_URL}/notification/preferences`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tipoId: Number(selectedTypeId) }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        setError(data.error || 'No se pudo guardar la configuración');
        return;
      }
      setSuccess('Tipo de notificación actualizado');
      setAvailableTypes(data.availableTypes || []);
      setSelectedTypeId(data.currentType?.id?.toString() || selectedTypeId);
      if (data.telegram) {
        setTelegramInfo({
          registered: !!data.telegram.registered,
          identifier: data.telegram.identifier ?? null,
          canSelectTelegram: !!data.telegram.canSelectTelegram,
        });
      }
    } catch (e) {
      setError(e.message || 'Error de red');
    } finally {
      setSaving(false);
    }
  };

  const handleStartTelegram = async () => {
    setTelegramMessage('');
    setError('');
    try {
      const res = await fetch(`${API_URL}/telegram/request-token-automated`, {
        method: 'POST',
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'No se pudo iniciar la vinculación Telegram');
        return;
      }
      setTelegramMessage(data.mensaje || 'Se ha iniciado la vinculación por Telegram / correo.');
    } catch (e) {
      setError(e.message || 'Error de red al iniciar Telegram');
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2>Configuración de Notificaciones</h2>
          <div>
            <button className="auth-button secondary" onClick={() => navigate('/welcome')} style={{ marginRight: '0.5rem' }}>
              Volver
            </button>
            <button className="auth-button secondary" onClick={handleLogout}>
              Cerrar sesión
            </button>
          </div>
        </div>

        <p style={{ marginBottom: '1rem' }}>
          Usuario: <strong>{user?.username}</strong> {user?.email && <>({user.email})</>}
        </p>

        {loading ? (
          <p>Cargando preferencias...</p>
        ) : (
          <>
            {error && <p style={{ color: 'red' }}>{error}</p>}
            {success && <p style={{ color: 'green' }}>{success}</p>}

            <form onSubmit={handleSave}>
              <label style={{ display: 'block', marginBottom: '0.25rem' }}>Tipo de notificación</label>
              <select
                value={selectedTypeId}
                onChange={(e) => setSelectedTypeId(e.target.value)}
                required
                style={{ width: '100%', padding: '0.5rem', marginBottom: '0.75rem' }}
              >
                <option value="" disabled>
                  Selecciona un tipo
                </option>
                {availableTypes.map((t) => (
                  <option
                    key={t.id}
                    value={t.id}
                    disabled={
                      t.name === 'TELEGRAM' && telegramInfo && !telegramInfo.canSelectTelegram
                    }
                  >
                    {t.name}
                  </option>
                ))}
              </select>

              {telegramInfo && !telegramInfo.registered && (
                <p style={{ fontSize: '0.9rem', color: '#b45309', marginBottom: '0.75rem' }}>
                  Para seleccionar Telegram primero debes registrar tu Telegram mediante el bot.
                </p>
              )}

              <button type="submit" className="auth-button" disabled={saving}>
                {saving ? 'Guardando...' : 'Guardar preferencias'}
              </button>
            </form>

            <hr style={{ margin: '1.5rem 0' }} />

            <h3>Estado de Telegram</h3>
            {telegramInfo?.registered ? (
              <p>
                Telegram vinculado. Identificador: <strong>{telegramInfo.identifier}</strong>
              </p>
            ) : (
              <p>No tienes Telegram vinculado todavía.</p>
            )}

            <button
              type="button"
              className="auth-button secondary"
              onClick={handleStartTelegram}
              style={{ marginTop: '0.5rem' }}
            >
              Iniciar vinculación Telegram (bot)
            </button>

            {telegramMessage && <p style={{ marginTop: '0.5rem', color: 'green' }}>{telegramMessage}</p>}
          </>
        )}
      </div>
    </div>
  );
}
