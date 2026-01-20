import React, { useState, useEffect } from 'react';
import { Loader, AlertTriangle, XCircle, AlertCircle } from 'lucide-react';
import ServiceFallback from '../ServiceFallback/ServiceFallback';

const LoadingWithFallback = ({ 
  isLoading, 
  error, 
  serviceName, 
  onRetry, 
  timeout = 10000,
  children 
}) => {
  const [isTimeout, setIsTimeout] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    if (isLoading && timeout) {
      const timer = setTimeout(() => {
        setIsTimeout(true);
      }, timeout);

      return () => clearTimeout(timer);
    } else {
      setIsTimeout(false);
    }
  }, [isLoading, timeout]);

  // Afficher ServiceFallback seulement pour les vrais problèmes de service
  if (error && error.shouldShowFallback) {
    const errorType = error.type || 'unavailable';
    const isCircuit = error.type === 'unavailable' || error.type === 'timeout';
    
    return (
      <ServiceFallback
        serviceName={serviceName}
        errorType={errorType}
        isCircuitBreaker={isCircuit}
        retryAction={onRetry}
      />
    );
  }

  // Afficher un message d'erreur simple pour les erreurs client (comme mot de passe incorrect)
  if (error && !error.shouldShowFallback) {
    return (
      <div style={{
        background: error.type === 'unauthorized' ? '#fef3c7' : '#f1f5f9',
        border: error.type === 'unauthorized' ? '1px solid #f59e0b' : '1px solid #e2e8f0',
        borderRadius: '12px',
        padding: '25px',
        textAlign: 'center',
        margin: '20px auto',
        maxWidth: '500px'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '12px',
          marginBottom: '15px'
        }}>
          {error.type === 'unauthorized' ? (
            <XCircle size={24} color="#d97706" />
          ) : (
            <AlertCircle size={24} color="#64748b" />
          )}
        </div>
        
        <h4 style={{
          fontSize: '18px',
          fontWeight: '600',
          color: error.type === 'unauthorized' ? '#92400e' : '#475569',
          marginBottom: '10px'
        }}>
          {error.type === 'unauthorized' ? 'Échec de connexion' : 'Erreur'}
        </h4>
        
        <p style={{
          color: error.type === 'unauthorized' ? '#92400e' : '#64748b',
          fontSize: '16px',
          lineHeight: '1.6',
          marginBottom: '20px'
        }}>
          {error.message}
        </p>
        
        {onRetry && (
          <button
            onClick={onRetry}
            style={{
              padding: '10px 24px',
              background: error.type === 'unauthorized' ? '#f59e0b' : '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '500',
              cursor: 'pointer'
            }}
          >
            Réessayer
          </button>
        )}
      </div>
    );
  }

  if (isLoading) {
    return (
      <div style={{
        minHeight: '300px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px'
      }}>
        <div style={{ position: 'relative' }}>
          <div style={{
            width: '60px',
            height: '60px',
            border: '3px solid #e2e8f0',
            borderTopColor: '#667eea',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }} />
          
          {isTimeout && (
            <div style={{
              position: 'absolute',
              top: '-10px',
              right: '-10px',
              width: '30px',
              height: '30px',
              background: '#f59e0b',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              animation: 'pulse 2s infinite'
            }}>
              <AlertTriangle size={14} color="white" />
            </div>
          )}
        </div>

        <p style={{
          marginTop: '20px',
          fontSize: '16px',
          color: '#4a5568',
          fontWeight: '500'
        }}>
          Chargement {serviceName ? `du service ${serviceName}` : '...'}
        </p>

        {isTimeout && (
          <div style={{
            marginTop: '20px',
            padding: '15px',
            background: '#fef3c7',
            borderRadius: '10px',
            maxWidth: '400px',
            textAlign: 'center'
          }}>
            <p style={{ color: '#92400e', marginBottom: '10px', fontSize: '14px' }}>
              ⏱️ Le chargement prend plus de temps que prévu...
            </p>
            
            <button
              onClick={() => setShowDetails(!showDetails)}
              style={{
                background: 'none',
                border: 'none',
                color: '#d97706',
                fontSize: '13px',
                cursor: 'pointer',
                textDecoration: 'underline'
              }}
            >
              {showDetails ? 'Masquer les détails' : 'Voir les suggestions'}
            </button>

            {showDetails && (
              <div style={{
                marginTop: '15px',
                padding: '12px',
                background: 'rgba(255,255,255,0.5)',
                borderRadius: '8px',
                fontSize: '13px',
                color: '#92400e',
                textAlign: 'left'
              }}>
                <ul style={{ margin: 0, paddingLeft: '20px' }}>
                  <li>Vérifiez votre connexion internet</li>
                  <li>Le service peut être temporairement surchargé</li>
                  <li>Essayez de rafraîchir la page dans quelques instants</li>
                </ul>
              </div>
            )}
          </div>
        )}

        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          @keyframes pulse {
            0%, 100% { transform: scale(1); opacity: 1; }
            50% { transform: scale(1.1); opacity: 0.8; }
          }
        `}</style>
      </div>
    );
  }

  return children;
};

export default LoadingWithFallback;