import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/Auth.css';

export default function Verify2FA() {
  const navigate = useNavigate();
  const location = useLocation();
  const { verify2fa, resend2fa, error, clearError, require2fa, twofaUsername, startTwofa, checkAuth } = useAuth();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendMessage, setResendMessage] = useState('');
  const [localError, setLocalError] = useState('');
  const [redirectEmail, setRedirectEmail] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const emailParam = params.get('email') || params.get('username');
    if (emailParam) {
      setRedirectEmail(emailParam);
      if (!twofaUsername) {
        startTwofa(emailParam);
      }
    }
  }, [location.search, startTwofa, twofaUsername]);

  useEffect(() => {
    // Si no hay email en la URL ni sesión 2FA pendiente, redirigir a login
    const params = new URLSearchParams(location.search);
    const emailParam = params.get('email') || params.get('username');
    if (!emailParam && (!require2fa || !twofaUsername)) {
      navigate('/login', { replace: true });
    }
  }, [location.search, require2fa, twofaUsername, navigate]);

  useEffect(() => {
    clearError();
  }, [clearError]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    setResendMessage('');
    
    if (!code) {
      setLocalError('Por favor ingresa el código 2FA');
      return;
    }

    if (code.length !== 6) {
      setLocalError('El código debe tener 6 dígitos');
      return;
    }

    setLoading(true);
    const username = twofaUsername || redirectEmail;
    const success = await verify2fa(username, code);
    setLoading(false);

    if (success) {
      const authed = await checkAuth();
      if (authed) {
        navigate('/welcome', { replace: true });
      } else {
        setLocalError('No se pudo cargar la sesión. Intenta nuevamente.');
      }
    } else {
      setLocalError(error || 'Código inválido o expirado');
      setCode('');
    }
  };

  const handleResend = async () => {
    const username = twofaUsername || redirectEmail;
    if (!username || resendLoading) return;
    clearError();
    setLocalError('');
    setResendMessage('');
    setResendLoading(true);
    const ok = await resend2fa(username);
    setResendMessage(ok ? 'Nuevo código enviado.' : 'No se pudo reenviar el código.');
    setResendLoading(false);
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Verificación 2FA</h1>
        <p className="auth-subtitle">
          Ingresa el código de 6 dígitos enviado a tu correo
        </p>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="code">Código 2FA</label>
            <input
              id="code"
              type="text"
              placeholder="000000"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              disabled={loading}
              autoFocus
              maxLength={6}
              style={{ fontSize: '24px', textAlign: 'center', letterSpacing: '8px' }}
            />
          </div>

          {(error || localError) && (
            <div className="error-message">
              {localError || error}
            </div>
          )}
          {resendMessage && (
            <div className="info-message">
              {resendMessage}
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={loading || code.length !== 6}>
            {loading ? 'Verificando...' : 'Verificar Código'}
          </button>
        </form>

        <p className="auth-footer">
          <button
            type="button"
            className="link-button"
            onClick={handleResend}
            disabled={resendLoading || !(twofaUsername || redirectEmail)}
          >
            {resendLoading ? 'Reenviando...' : 'Reenviar código'}
          </button>
        </p>

        <p className="auth-footer">
          <a href="/login" onClick={(e) => {
            e.preventDefault();
            navigate('/login');
          }}>Volver al inicio de sesión</a>
        </p>
      </div>
    </div>
  );
}
