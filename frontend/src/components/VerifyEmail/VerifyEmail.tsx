import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle, RefreshCw } from 'lucide-react';
import Navbar from '../Navigation/Navbar';
import api from '../../services/api';

const VerifyEmail: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    email: location.state?.email || '',
    code: '',
  });
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    if (!formData.email) {
      navigate('/register');
    }
    
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown, formData.email, navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name === 'code') {
      const numericValue = value.replace(/\D/g, '');
      if (numericValue.length <= 6) {
        setFormData({
          ...formData,
          [name]: numericValue,
        });
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      console.log('Vérification du code pour:', formData.email);
      
      const response = await api.post('/auth/verify', {
        email: formData.email,
        verificationCode: formData.code
      });
      
      console.log('Réponse vérification:', response.data);
      
      if (response.data.success) {
        setSuccess('Compte vérifié avec succès !');
        
        // Stocker les infos utilisateur
        localStorage.setItem('user', JSON.stringify({
          email: response.data.email,
          nom: response.data.nom,
          id: response.data.id,
          roles: response.data.roles || ['ROLE_CLIENT'],
          verified: true
        }));
        
        // Rediriger
        setTimeout(() => {
          if (response.data.roles?.includes('ROLE_ADMIN')) {
            navigate('/admin/dashboard');
          } else {
            navigate('/dashboard');
          }
        }, 2000);
      }
      
    } catch (err: any) {
      console.error('Erreur vérification:', err);
      
      if (err.response) {
        const errorData = err.response.data;
        setError(errorData?.message || errorData?.error || 'Code incorrect');
      } else if (err.request) {
        setError('Pas de réponse du serveur');
      } else {
        setError('Erreur: ' + err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (countdown > 0) return;
    
    setError('');
    setSuccess('');
    setResendLoading(true);

    try {
      const response = await api.post('/auth/resend-code', {
        email: formData.email
      });
      
      setSuccess('Un nouveau code a été envoyé (voir console serveur)');
      setCountdown(60); // 60 secondes
      
    } catch (err: any) {
      setError('Erreur lors du renvoi du code');
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)' }}>
      <Navbar />
      
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: 'calc(100vh - 80px)',
        padding: '20px'
      }}>
        <div style={{ 
          width: '100%', 
          maxWidth: '450px',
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
              <Mail size={28} color="white" />
            </div>
            <h2 style={{ fontSize: '1.8rem', color: '#333', marginBottom: '10px' }}>
              Vérification Email
            </h2>
            <p style={{ color: '#666', marginBottom: '5px' }}>
              Entrez le code à 6 chiffres
            </p>
            <p style={{ 
              color: '#667eea', 
              fontWeight: '600',
              background: '#f0f4ff',
              padding: '8px 12px',
              borderRadius: '8px',
              display: 'inline-block',
              marginTop: '5px'
            }}>
              {formData.email}
            </p>
            <p style={{ color: '#888', fontSize: '14px', marginTop: '10px' }}>
              Voir la console du serveur pour le code
            </p>
          </div>

          {error && (
            <div style={{
              background: '#fee',
              color: '#c33',
              padding: '12px',
              borderRadius: '8px',
              marginBottom: '20px',
              border: '1px solid #fcc',
              fontSize: '14px'
            }}>
              {error}
            </div>
          )}

          {success && (
            <div style={{
              background: '#dfd',
              color: '#373',
              padding: '12px',
              borderRadius: '8px',
              marginBottom: '20px',
              border: '1px solid #afa',
              fontSize: '14px'
            }}>
              <CheckCircle size={16} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '30px' }}>
              <label style={{ display: 'block', marginBottom: '12px', color: '#555', fontWeight: '500' }}>
                Code de vérification (6 chiffres)
              </label>
              <input
                type="text"
                name="code"
                value={formData.code}
                onChange={handleChange}
                required
                maxLength={6}
                pattern="[0-9]{6}"
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '14px 16px',
                  border: '2px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '24px',
                  textAlign: 'center',
                  letterSpacing: '10px',
                  fontFamily: 'monospace',
                  fontWeight: 'bold',
                  backgroundColor: loading ? '#f8fafc' : 'white'
                }}
                placeholder="123456"
              />
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                marginTop: '10px',
                fontSize: '14px' 
              }}>
                <span style={{ color: '#666' }}>
                  Code valide 15 minutes
                </span>
                <button
                  type="button"
                  onClick={handleResendCode}
                  disabled={resendLoading || countdown > 0}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: countdown > 0 ? '#94a3b8' : '#667eea',
                    cursor: countdown > 0 ? 'not-allowed' : (resendLoading ? 'wait' : 'pointer'),
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                    fontWeight: '500',
                    fontSize: '14px'
                  }}
                >
                  {resendLoading ? 'Envoi...' : (
                    <>
                      <RefreshCw size={14} />
                      {countdown > 0 ? `Renvoyer (${countdown}s)` : 'Renvoyer le code'}
                    </>
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || formData.code.length !== 6}
              style={{
                width: '100%',
                padding: '14px',
                background: loading || formData.code.length !== 6 ? '#a0aec0' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: loading || formData.code.length !== 6 ? 'not-allowed' : 'pointer',
                opacity: loading || formData.code.length !== 6 ? 0.7 : 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px'
              }}
            >
              {loading ? 'Vérification...' : 'Vérifier le code'}
              {!loading && <CheckCircle size={20} />}
            </button>

            <div style={{ marginTop: '25px', textAlign: 'center' }}>
              <button
                type="button"
                onClick={() => navigate('/register')}
                style={{
                  padding: '10px 20px',
                  background: 'white',
                  color: '#667eea',
                  border: '2px solid #667eea',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontWeight: '500'
                }}
              >
                <ArrowLeft size={16} />
                Retour à l'inscription
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmail;