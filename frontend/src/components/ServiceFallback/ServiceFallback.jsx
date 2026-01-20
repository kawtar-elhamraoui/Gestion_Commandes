import React from 'react';
import { AlertTriangle, Clock, WifiOff, Server, AlertCircle,RefreshCw , Home } from 'lucide-react';

const ServiceFallback = ({ serviceName, errorType = 'unavailable', retryAction, isCircuitBreaker = false }) => {
  const getErrorConfig = () => {
    const configs = {
      unavailable: {
        icon: <Server size={48} color="#f59e0b" />,
        title: 'Service Indisponible',
        message: 'Le service est temporairement indisponible. Veuillez réessayer plus tard.',
        color: '#f59e0b'
      },
      timeout: {
        icon: <Clock size={48} color="#3b82f6" />,
        title: 'Délai d\'attente dépassé',
        message: 'Le service met trop de temps à répondre. Veuillez réessayer plus tard.',
        color: '#3b82f6'
      },
      network: {
        icon: <WifiOff size={48} color="#ef4444" />,
        title: 'Problème de connexion',
        message: 'Impossible de se connecter au service. Vérifiez votre connexion internet.',
        color: '#ef4444'
      },
      circuit: {
        icon: <AlertTriangle size={48} color="#d97706" />,
        title: 'Circuit Breaker Actif',
        message: 'Le système de protection est activé. Le service sera rétabli automatiquement.',
        color: '#d97706'
      }
    };

    return configs[errorType] || configs.unavailable;
  };

  const config = getErrorConfig();

  return (
    <div style={{
      background: 'white',
      borderRadius: '16px',
      padding: '40px',
      textAlign: 'center',
      boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
      border: `2px solid ${config.color}20`,
      animation: 'fadeIn 0.5s ease-out',
      maxWidth: '500px',
      margin: '40px auto'
    }}>
      <div style={{
        width: '100px',
        height: '100px',
        background: `${config.color}10`,
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '0 auto 25px',
        border: `2px solid ${config.color}30`
      }}>
        {config.icon}
      </div>

      <h3 style={{
        fontSize: '1.5rem',
        fontWeight: 'bold',
        color: '#2d3748',
        marginBottom: '12px'
      }}>
        {config.title}
      </h3>

      {serviceName && (
        <div style={{
          display: 'inline-block',
          background: '#f1f5f9',
          padding: '6px 16px',
          borderRadius: '20px',
          fontSize: '14px',
          color: '#475569',
          fontWeight: '500',
          marginBottom: '15px'
        }}>
          Service : <span style={{ color: config.color, fontWeight: '600' }}>{serviceName}</span>
        </div>
      )}

      <p style={{
        color: '#64748b',
        fontSize: '16px',
        lineHeight: '1.6',
        marginBottom: '30px'
      }}>
        {config.message}
      </p>

      {isCircuitBreaker && (
        <div style={{
          background: '#fef3c7',
          border: '1px solid #f59e0b',
          borderRadius: '10px',
          padding: '15px',
          marginBottom: '25px',
          textAlign: 'left'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <AlertCircle size={18} color="#d97706" />
            <span style={{ fontWeight: '600', color: '#92400e' }}>Circuit Breaker Info</span>
          </div>
          <p style={{ color: '#92400e', fontSize: '14px', margin: 0 }}>
            Le système a détecté plusieurs échecs consécutifs. Il se rétablira automatiquement dans quelques instants.
          </p>
        </div>
      )}

      {retryAction && (
        <button
          onClick={retryAction}
          style={{
            padding: '12px 32px',
            background: `linear-gradient(135deg, ${config.color} 0%, ${config.color}dd 100%)`,
            color: 'white',
            border: 'none',
            borderRadius: '10px',
            fontSize: '16px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '10px'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = `0 6px 12px ${config.color}40`;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          <RefreshCw size={18} />
          Réessayer maintenant
        </button>
      )}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default ServiceFallback;