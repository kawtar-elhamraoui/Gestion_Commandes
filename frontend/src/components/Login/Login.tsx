import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowLeft, LogIn, AlertCircle, Loader } from 'lucide-react';
import Navbar from '../Navigation/Navbar';
import api from '../../services/api';
import useApiError from '../hooks/useApiError';
import ToastNotification from '../ToastNotification/ToastNotification';
import LoadingWithFallback from '../LoadingWithFallback/LoadingWithFallback';

const Login: React.FC = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error' | 'info' | 'warning'} | null>(null);
  const navigate = useNavigate();
  
  // Utilisation du hook de gestion d'erreurs
  const { error: apiError, handleApiError, clearError }: any = useApiError();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };
  

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setToast(null);
    clearError();
    setLoading(true);

    try {
      console.log('Tentative de connexion avec:', formData.email);
      
      const response = await api.post('/auth/login', {
        email: formData.email,
        password: formData.password
      });
      
      console.log('Réponse du serveur:', response.data);
      
      if (response.data.success) {
        // Stocker les infos utilisateur AVEC LES RÔLES
        localStorage.setItem('user', JSON.stringify({
          email: response.data.email,
          nom: response.data.nom,
          id: response.data.id,
          roles: response.data.roles || ['ROLE_CLIENT'],
          message: response.data.message
        }));
        
        // Afficher un message de succès
        setToast({
          message: 'Connexion réussie !',
          type: 'success'
        });
        
        // Rediriger selon le rôle après un court délai
        setTimeout(() => {
          const userRoles = response.data.roles || [];
          if (userRoles.includes('ROLE_ADMIN')) {
            navigate('/admin/dashboard');
          } else {
            navigate('/dashboard');
          }
        }, 1500);
      } else {
        setError(response.data.message || 'Échec de connexion');
        setToast({
          message: response.data.message || 'Échec de connexion',
          type: 'error'
        });
      }
      
    } catch (err: any) {
      console.error('Erreur détaillée:', err);
      
      // Utiliser le hook de gestion d'erreurs
      handleApiError(err, 'service-auth');
      
      // Gérer la réponse d'erreur du serveur
      if (err.response) {
        const errorData = err.response.data;
        
        if (typeof errorData === 'string') {
          setError(errorData);
          setToast({
            message: errorData,
            type: 'error'
          });
        } else if (errorData && typeof errorData === 'object') {
          if (errorData.message) {
            setError(errorData.message);
            setToast({
              message: errorData.message,
              type: 'error'
            });
          } else if (errorData.error) {
            setError(errorData.error);
            setToast({
              message: errorData.error,
              type: 'error'
            });
          } else {
            setError('Email ou mot de passe incorrect');
            setToast({
              message: 'Email ou mot de passe incorrect',
              type: 'error'
            });
          }
        } else {
          setError('Email ou mot de passe incorrect');
          setToast({
            message: 'Email ou mot de passe incorrect',
            type: 'error'
          });
        }
      } else if (err.request) {
        setError('Pas de réponse du serveur. Vérifiez que le backend est démarré.');
        setToast({
          message: 'Service d\'authentification indisponible',
          type: 'error'
        });
      } else {
        setError('Erreur de configuration: ' + err.message);
        setToast({
          message: 'Erreur de configuration',
          type: 'error'
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)' }}>
      <Navbar />
      
      {/* Toast Notification */}
      {toast && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          zIndex: 9999
        }}>
          <ToastNotification
            message={toast.message}
            type={toast.type}
            duration={3000}
            onClose={() => setToast(null)}
          />
        </div>
      )}
      
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: 'calc(100vh - 80px)',
        padding: '20px'
      }}>
        {/* Utiliser LoadingWithFallback pour gérer les états de chargement et erreurs */}
        <LoadingWithFallback
          isLoading={loading}
          error={apiError}
          serviceName="Service Authentification"
          onRetry={handleSubmit}
          timeout={10000}
        >
          <div style={{ 
            width: '100%', 
            maxWidth: '400px',
            margin: '0 auto',
            background: 'white',
            borderRadius: '16px',
            padding: '40px',
            boxShadow: '0 10px 40px rgba(0,0,0,0.1)'
          }}>
            <div style={{ textAlign: 'center', marginBottom: '30px' }}>
              <div style={{
                width: '60px',
                height: '60px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 20px'
              }}>
                <LogIn size={28} color="white" />
              </div>
              <h2 style={{ fontSize: '1.8rem', color: '#333', marginBottom: '10px' }}>
                Connexion
              </h2>
              <p style={{ color: '#666' }}>
                Accédez à votre espace personnel
              </p>
            </div>

            {error && !apiError && (
              <div style={{
                background: '#fee',
                color: '#c33',
                padding: '12px',
                borderRadius: '8px',
                marginBottom: '20px',
                border: '1px solid #fcc',
                fontSize: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}>
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: '#555', fontWeight: '500' }}>
                  <Mail size={16} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                  Adresse email
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  disabled={loading}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '2px solid #e2e8f0',
                    borderRadius: '8px',
                    fontSize: '16px',
                    transition: 'border-color 0.3s',
                    backgroundColor: loading ? '#f8fafc' : 'white'
                  }}
                  placeholder="votre@email.com"
                  onFocus={(e) => e.target.style.borderColor = '#667eea'}
                  onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                />
              </div>

              <div style={{ marginBottom: '30px' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: '#555', fontWeight: '500' }}>
                  <Lock size={16} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                  Mot de passe
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  disabled={loading}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '2px solid #e2e8f0',
                    borderRadius: '8px',
                    fontSize: '16px',
                    transition: 'border-color 0.3s',
                    backgroundColor: loading ? '#f8fafc' : 'white'
                  }}
                  placeholder="Votre mot de passe"
                  onFocus={(e) => e.target.style.borderColor = '#667eea'}
                  onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '14px',
                  background: loading ? '#a0aec0' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.7 : 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px',
                  transition: 'all 0.3s ease',
                  boxShadow: loading ? 'none' : '0 4px 6px rgba(102, 126, 234, 0.3)'
                }}
                onMouseEnter={(e) => {
                  if (!loading) {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 6px 12px rgba(102, 126, 234, 0.4)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!loading) {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 4px 6px rgba(102, 126, 234, 0.3)';
                  }
                }}
              >
                {loading ? (
                  <>
                    <Loader size={20} className="spin" />
                    Connexion...
                  </>
                ) : (
                  <>
                    Se connecter
                    <LogIn size={20} />
                  </>
                )}
              </button>

              <div style={{ marginTop: '20px', textAlign: 'center' }}>
                <Link 
                  to="/" 
                  style={{
                    color: '#667eea',
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#764ba2';
                    e.currentTarget.style.paddingLeft = '5px';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = '#667eea';
                    e.currentTarget.style.paddingLeft = '0';
                  }}
                >
                  <ArrowLeft size={16} />
                  Retour à l'accueil
                </Link>
              </div>

              <div style={{ marginTop: '30px', paddingTop: '20px', borderTop: '1px solid #e2e8f0', textAlign: 'center' }}>
                <p style={{ color: '#666', marginBottom: '10px' }}>
                  Pas encore de compte ?
                </p>
                <Link 
                  to="/register" 
                  style={{
                    display: 'inline-block',
                    padding: '10px 30px',
                    background: 'white',
                    color: '#667eea',
                    border: '2px solid #667eea',
                    borderRadius: '8px',
                    textDecoration: 'none',
                    fontWeight: '600',
                    transition: 'all 0.3s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#667eea';
                    e.currentTarget.style.color = 'white';
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 4px 6px rgba(102, 126, 234, 0.3)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'white';
                    e.currentTarget.style.color = '#667eea';
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  Créer un compte
                </Link>
              </div>
              
              {/* Mot de passe oublié */}
              <div style={{ marginTop: '20px', textAlign: 'center' }}>
                <Link 
                  to="/forgot-password" 
                  style={{
                    color: '#666',
                    textDecoration: 'none',
                    fontSize: '14px',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#667eea';
                    e.currentTarget.style.textDecoration = 'underline';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = '#666';
                    e.currentTarget.style.textDecoration = 'none';
                  }}
                >
                  Mot de passe oublié ?
                </Link>
              </div>
            </form>
          </div>
        </LoadingWithFallback>
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        .spin {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default Login;