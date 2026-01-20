import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Phone, Home, ArrowLeft, UserPlus, Shield, Check, AlertCircle, Loader } from 'lucide-react';
import Navbar from '../Navigation/Navbar';
import api from '../../services/api';
import useApiError from '../hooks/useApiError';
import ToastNotification from '../ToastNotification/ToastNotification';
import LoadingWithFallback from '../LoadingWithFallback/LoadingWithFallback';

const Register: React.FC = () => {
  const [formData, setFormData] = useState({
    nom: '',
    email: '',
    password: '',
    telephone: '',
    adresse: '',
    role: 'CLIENT'
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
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

  const handleRoleSelect = (role: 'CLIENT' | 'ADMIN') => {
    setFormData({
      ...formData,
      role: role
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setToast(null);
    clearError();
    setLoading(true);

    try {
      console.log('Tentative d\'inscription:', formData);
      
      const response = await api.post('/auth/register', formData);
      
      console.log('Réponse du serveur:', response.data);
      
      if (response.data.verificationRequired) {
        setSuccess('Un code de vérification a été envoyé (voir console du serveur Spring Boot)');
        setToast({
          message: 'Un code de vérification a été envoyé',
          type: 'success'
        });
        
        // Rediriger vers la page de vérification après 2 secondes
        setTimeout(() => {
          navigate('/verify-email', { 
            state: { 
              email: formData.email,
              message: response.data.detail 
            } 
          });
        }, 2000);
      } else {
        setError('Réponse inattendue du serveur');
        setToast({
          message: 'Réponse inattendue du serveur',
          type: 'error'
        });
      }
      
    } catch (err: any) {
      console.error('Erreur détaillée:', err);
      
      // Utiliser le hook de gestion d'erreurs
      handleApiError(err, 'service-auth');
      
      // Gestion des erreurs spécifiques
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
            try {
              setError(`Erreur ${err.response.status}: ${JSON.stringify(errorData)}`);
              setToast({
                message: `Erreur ${err.response.status}`,
                type: 'error'
              });
            } catch {
              setError(`Erreur ${err.response.status}`);
              setToast({
                message: `Erreur ${err.response.status}`,
                type: 'error'
              });
            }
          }
        } else {
          setError(`Erreur ${err.response.status}`);
          setToast({
            message: `Erreur ${err.response.status}`,
            type: 'error'
          });
        }
      } else if (err.request) {
        setError('Pas de réponse du serveur. Vérifiez que le service-client est démarré.');
        setToast({
          message: 'Service d\'inscription indisponible',
          type: 'error'
        });
      } else {
        setError('Erreur: ' + err.message);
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
    <div style={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    }}>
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
          serviceName="Service Inscription"
          onRetry={handleSubmit}
          timeout={10000}
        >
          <div style={{ 
            width: '100%', 
            maxWidth: '500px',
            margin: '0 auto',
            background: 'white',
            borderRadius: '20px',
            padding: '40px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.08)',
            border: '1px solid rgba(0,0,0,0.05)'
          }}>
            <div style={{ textAlign: 'center', marginBottom: '35px' }}>
              <div style={{
                width: '70px',
                height: '70px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 20px',
                boxShadow: '0 10px 20px rgba(102, 126, 234, 0.3)'
              }}>
                <UserPlus size={32} color="white" />
              </div>
              <h2 style={{ 
                fontSize: '1.9rem', 
                color: '#1a202c', 
                marginBottom: '8px',
                fontWeight: '700',
                letterSpacing: '-0.5px'
              }}>
                Créer un compte
              </h2>
              <p style={{ 
                color: '#718096', 
                fontSize: '15px',
                lineHeight: '1.5'
              }}>
                Rejoignez notre plateforme et découvrez une expérience shopping unique
              </p>
            </div>

            {error && !apiError && (
              <div style={{
                background: 'linear-gradient(135deg, #fed7d7 0%, #feb2b2 100%)',
                color: '#742a2a',
                padding: '16px',
                borderRadius: '12px',
                marginBottom: '24px',
                border: '1px solid #fc8181',
                fontSize: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                animation: 'slideDown 0.3s ease-out'
              }}>
                <div style={{
                  width: '24px',
                  height: '24px',
                  background: '#c53030',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <AlertCircle size={14} color="white" />
                </div>
                <div>
                  <strong style={{ display: 'block', marginBottom: '4px' }}>Erreur</strong>
                  {error}
                </div>
              </div>
            )}

            {success && (
              <div style={{
                background: 'linear-gradient(135deg, #c6f6d5 0%, #9ae6b4 100%)',
                color: '#22543d',
                padding: '16px',
                borderRadius: '12px',
                marginBottom: '24px',
                border: '1px solid #68d391',
                fontSize: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                animation: 'slideDown 0.3s ease-out'
              }}>
                <div style={{
                  width: '24px',
                  height: '24px',
                  background: '#38a169',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <Check size={14} color="white" />
                </div>
                <div>
                  <strong style={{ display: 'block', marginBottom: '4px' }}>Succès</strong>
                  {success}
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {/* Section Type de Compte */}
              <div style={{ marginBottom: '30px' }}>
                <h3 style={{
                  fontSize: '16px',
                  fontWeight: '600',
                  color: '#2d3748',
                  marginBottom: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px'
                }}>
                  <Shield size={18} color="#667eea" />
                  Type de compte
                </h3>
                
                <div style={{
                  display: 'flex',
                  gap: '12px',
                  background: '#f8fafc',
                  padding: '4px',
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0'
                }}>
                  <button
                    type="button"
                    onClick={() => handleRoleSelect('CLIENT')}
                    disabled={loading}
                    style={{
                      flex: 1,
                      padding: '20px 16px',
                      background: formData.role === 'CLIENT' 
                        ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' 
                        : 'transparent',
                      border: 'none',
                      borderRadius: '10px',
                      cursor: loading ? 'not-allowed' : 'pointer',
                      transition: 'all 0.3s ease',
                      position: 'relative',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '12px',
                      color: formData.role === 'CLIENT' ? 'white' : '#4a5568',
                      opacity: loading ? 0.6 : 1
                    }}
                  >
                    <div style={{
                      width: '44px',
                      height: '44px',
                      background: formData.role === 'CLIENT' 
                        ? 'rgba(255,255,255,0.2)' 
                        : 'white',
                      borderRadius: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: formData.role === 'CLIENT' 
                        ? '0 4px 12px rgba(0,0,0,0.15)' 
                        : '0 2px 8px rgba(0,0,0,0.05)'
                    }}>
                      <User size={22} color={formData.role === 'CLIENT' ? 'white' : '#667eea'} />
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{
                        fontWeight: '600',
                        fontSize: '16px',
                        marginBottom: '4px'
                      }}>
                        Client
                      </div>
                      <div style={{
                        fontSize: '13px',
                        opacity: 0.8,
                        lineHeight: '1.4'
                      }}>
                        Acheter des produits
                      </div>
                    </div>
                    {formData.role === 'CLIENT' && (
                      <div style={{
                        position: 'absolute',
                        top: '12px',
                        right: '12px',
                        width: '20px',
                        height: '20px',
                        background: 'white',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <Check size={12} color="#667eea" />
                      </div>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRoleSelect('ADMIN')}
                    disabled={loading}
                    style={{
                      flex: 1,
                      padding: '20px 16px',
                      background: formData.role === 'ADMIN' 
                        ? 'linear-gradient(135deg, #059669 0%, #047857 100%)' 
                        : 'transparent',
                      border: 'none',
                      borderRadius: '10px',
                      cursor: loading ? 'not-allowed' : 'pointer',
                      transition: 'all 0.3s ease',
                      position: 'relative',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '12px',
                      color: formData.role === 'ADMIN' ? 'white' : '#4a5568',
                      opacity: loading ? 0.6 : 1
                    }}
                  >
                    <div style={{
                      width: '44px',
                      height: '44px',
                      background: formData.role === 'ADMIN' 
                        ? 'rgba(255,255,255,0.2)' 
                        : 'white',
                      borderRadius: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: formData.role === 'ADMIN' 
                        ? '0 4px 12px rgba(0,0,0,0.15)' 
                        : '0 2px 8px rgba(0,0,0,0.05)'
                    }}>
                      <Shield size={22} color={formData.role === 'ADMIN' ? 'white' : '#059669'} />
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{
                        fontWeight: '600',
                        fontSize: '16px',
                        marginBottom: '4px'
                      }}>
                        Admin
                      </div>
                      <div style={{
                        fontSize: '13px',
                        opacity: 0.8,
                        lineHeight: '1.4'
                      }}>
                        Gérer la boutique
                      </div>
                    </div>
                    {formData.role === 'ADMIN' && (
                      <div style={{
                        position: 'absolute',
                        top: '12px',
                        right: '12px',
                        width: '20px',
                        height: '20px',
                        background: 'white',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <Check size={12} color="#059669" />
                      </div>
                    )}
                  </button>
                </div>

                {formData.role === 'ADMIN' && (
                  <div style={{
                    marginTop: '16px',
                    padding: '16px',
                    background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
                    border: '1px solid #f59e0b',
                    borderRadius: '12px',
                    animation: 'fadeIn 0.3s ease-out'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                      <div style={{
                        width: '24px',
                        height: '24px',
                        background: '#d97706',
                        borderRadius: '6px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}>
                        <Shield size={14} color="white" />
                      </div>
                      <div>
                        <strong style={{ 
                          display: 'block', 
                          color: '#92400e', 
                          marginBottom: '6px',
                          fontSize: '15px'
                        }}>
                          Compte Administrateur
                        </strong>
                        <p style={{ 
                          color: '#92400e', 
                          fontSize: '13.5px', 
                          margin: 0,
                          lineHeight: '1.5',
                          opacity: 0.9
                        }}>
                          Vous aurez accès au dashboard d'administration pour gérer les produits, commandes et utilisateurs.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Champs du formulaire */}
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: '1fr 1fr',
                gap: '20px',
                marginBottom: '20px'
              }}>
                <div>
                  <label style={{ 
                    display: 'block', 
                    marginBottom: '10px', 
                    color: '#4a5568', 
                    fontSize: '14px',
                    fontWeight: '600'
                  }}>
                    <User size={14} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                    Nom complet
                  </label>
                  <input
                    type="text"
                    name="nom"
                    value={formData.nom}
                    onChange={handleChange}
                    required
                    disabled={loading}
                    style={{
                      width: '100%',
                      padding: '14px',
                      border: '2px solid #e2e8f0',
                      borderRadius: '10px',
                      fontSize: '15px',
                      transition: 'all 0.3s',
                      backgroundColor: loading ? '#f8fafc' : 'white',
                      outline: 'none'
                    }}
                    placeholder=" "
                    onFocus={(e) => {
                      e.target.style.borderColor = '#667eea';
                      e.target.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#e2e8f0';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>

                <div>
                  <label style={{ 
                    display: 'block', 
                    marginBottom: '10px', 
                    color: '#4a5568', 
                    fontSize: '14px',
                    fontWeight: '600'
                  }}>
                    <Mail size={14} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                    Email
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
                      padding: '14px',
                      border: '2px solid #e2e8f0',
                      borderRadius: '10px',
                      fontSize: '15px',
                      transition: 'all 0.3s',
                      backgroundColor: loading ? '#f8fafc' : 'white',
                      outline: 'none'
                    }}
                    placeholder=""
                    onFocus={(e) => {
                      e.target.style.borderColor = '#667eea';
                      e.target.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#e2e8f0';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '10px', 
                  color: '#4a5568', 
                  fontSize: '14px',
                  fontWeight: '600'
                }}>
                  <Lock size={14} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                  Mot de passe
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  minLength={6}
                  disabled={loading}
                  style={{
                    width: '100%',
                    padding: '14px',
                    border: '2px solid #e2e8f0',
                    borderRadius: '10px',
                    fontSize: '15px',
                    transition: 'all 0.3s',
                    backgroundColor: loading ? '#f8fafc' : 'white',
                    outline: 'none'
                  }}
                  placeholder=" "
                  onFocus={(e) => {
                    e.target.style.borderColor = '#667eea';
                    e.target.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
                    e.target.style.letterSpacing = '1px';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#e2e8f0';
                    e.target.style.boxShadow = 'none';
                    e.target.style.letterSpacing = 'normal';
                  }}
                />
              </div>

              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: '1fr 1fr',
                gap: '20px',
                marginBottom: '30px'
              }}>
                <div>
                  <label style={{ 
                    display: 'block', 
                    marginBottom: '10px', 
                    color: '#4a5568', 
                    fontSize: '14px',
                    fontWeight: '600'
                  }}>
                    <Phone size={14} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                    Téléphone
                  </label>
                  <input
                    type="tel"
                    name="telephone"
                    value={formData.telephone}
                    onChange={handleChange}
                    disabled={loading}
                    style={{
                      width: '100%',
                      padding: '14px',
                      border: '2px solid #e2e8f0',
                      borderRadius: '10px',
                      fontSize: '15px',
                      transition: 'all 0.3s',
                      backgroundColor: loading ? '#f8fafc' : 'white',
                      outline: 'none'
                    }}
                    placeholder=" "
                    onFocus={(e) => {
                      e.target.style.borderColor = '#667eea';
                      e.target.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#e2e8f0';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>

                <div>
                  <label style={{ 
                    display: 'block', 
                    marginBottom: '10px', 
                    color: '#4a5568', 
                    fontSize: '14px',
                    fontWeight: '600'
                  }}>
                    <Home size={14} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                    Adresse
                  </label>
                  <input
                    type="text"
                    name="adresse"
                    value={formData.adresse}
                    onChange={handleChange}
                    disabled={loading}
                    style={{
                      width: '100%',
                      padding: '14px',
                      border: '2px solid #e2e8f0',
                      borderRadius: '10px',
                      fontSize: '15px',
                      transition: 'all 0.3s',
                      backgroundColor: loading ? '#f8fafc' : 'white',
                      outline: 'none'
                    }}
                    placeholder=""
                    onFocus={(e) => {
                      e.target.style.borderColor = '#667eea';
                      e.target.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#e2e8f0';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '16px',
                  background: loading ? '#a0aec0' : (
                    formData.role === 'ADMIN' 
                      ? 'linear-gradient(135deg, #059669 0%, #047857 100%)' 
                      : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                  ),
                  color: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.7 : 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '12px',
                  transition: 'all 0.3s',
                  boxShadow: loading ? 'none' : (
                    formData.role === 'ADMIN' 
                      ? '0 10px 20px rgba(5, 150, 105, 0.3)' 
                      : '0 10px 20px rgba(102, 126, 234, 0.3)'
                  ),
                  position: 'relative',
                  overflow: 'hidden'
                }}
                onMouseEnter={(e) => {
                  if (!loading) {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = formData.role === 'ADMIN' 
                      ? '0 15px 30px rgba(5, 150, 105, 0.4)' 
                      : '0 15px 30px rgba(102, 126, 234, 0.4)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!loading) {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = formData.role === 'ADMIN' 
                      ? '0 10px 20px rgba(5, 150, 105, 0.3)' 
                      : '0 10px 20px rgba(102, 126, 234, 0.3)';
                  }
                }}
              >
                {loading ? (
                  <>
                    <Loader size={20} className="spin" />
                    <span style={{ marginLeft: '8px' }}>Inscription en cours...</span>
                  </>
                ) : (
                  <>
                    <UserPlus size={20} />
                    {formData.role === 'ADMIN' ? 'Créer mon compte Admin' : 'Créer mon compte'}
                  </>
                )}
              </button>

              <div style={{ 
                marginTop: '30px', 
                textAlign: 'center',
                paddingTop: '25px',
                borderTop: '1px solid #e2e8f0'
              }}>
                <p style={{ 
                  color: '#718096', 
                  fontSize: '15px',
                  marginBottom: '16px'
                }}>
                  Vous avez déjà un compte ?
                </p>
                <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                  <Link 
                    to="/login" 
                    style={{
                      padding: '12px 28px',
                      background: 'white',
                      color: '#667eea',
                      border: '2px solid #667eea',
                      borderRadius: '10px',
                      textDecoration: 'none',
                      fontWeight: '600',
                      fontSize: '15px',
                      transition: 'all 0.3s',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = '#667eea';
                      e.currentTarget.style.color = 'white';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 8px 16px rgba(102, 126, 234, 0.3)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'white';
                      e.currentTarget.style.color = '#667eea';
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    <User size={16} />
                    Se connecter
                  </Link>
                  
                  <Link 
                    to="/" 
                    style={{
                      padding: '12px 28px',
                      background: '#f8fafc',
                      color: '#4a5568',
                      border: '2px solid #e2e8f0',
                      borderRadius: '10px',
                      textDecoration: 'none',
                      fontWeight: '600',
                      fontSize: '15px',
                      transition: 'all 0.3s',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = '#e2e8f0';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = '#f8fafc';
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}
                  >
                    <ArrowLeft size={16} />
                    Accueil
                  </Link>
                </div>
              </div>
            </form>
          </div>
        </LoadingWithFallback>
      </div>

      {/* Styles CSS pour les animations */}
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          
          @keyframes slideDown {
            from {
              opacity: 0;
              transform: translateY(-10px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(5px); }
            to { opacity: 1; transform: translateY(0); }
          }
          
          .spin {
            animation: spin 1s linear infinite;
          }
        `}
      </style>
    </div>
  );
};

export default Register;