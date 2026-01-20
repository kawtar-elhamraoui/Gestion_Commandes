
import React, { useEffect } from 'react';
import { X, CheckCircle, AlertTriangle, Info, AlertCircle } from 'lucide-react';

const ToastNotification = ({ 
  message, 
  type = 'error', 
  duration = 5000,
  onClose 
}) => {
  useEffect(() => {
    if (duration && onClose) {
      const timer = setTimeout(onClose, duration);
      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  const getConfig = () => {
    const configs = {
      error: {
        icon: <AlertCircle size={20} />,
        bg: 'linear-gradient(135deg, #fed7d7 0%, #feb2b2 100%)',
        border: '#fc8181',
        text: '#742a2a'
      },
      warning: {
        icon: <AlertTriangle size={20} />,
        bg: 'linear-gradient(135deg, #feebc8 0%, #fed7d2 100%)',
        border: '#fbd38d',
        text: '#92400e'
      },
      info: {
        icon: <Info size={20} />,
        bg: 'linear-gradient(135deg, #dbeafe 0%, #c3dafe 100%)',
        border: '#93c5fd',
        text: '#1e40af'
      },
      success: {
        icon: <CheckCircle size={20} />,
        bg: 'linear-gradient(135deg, #c6f6d5 0%, #9ae6b4 100%)',
        border: '#68d391',
        text: '#22543d'
      }
    };
    return configs[type] || configs.error;
  };

  const config = getConfig();

  return (
    <div style={{
      background: config.bg,
      border: `1px solid ${config.border}`,
      borderRadius: '12px',
      padding: '16px 20px',
      color: config.text,
      boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
      display: 'flex',
      alignItems: 'flex-start',
      gap: '12px',
      maxWidth: '400px',
      animation: 'slideInRight 0.3s ease-out'
    }}>
      <div style={{ flexShrink: 0, marginTop: '2px' }}>
        {config.icon}
      </div>
      
      <div style={{ flex: 1 }}>
        <p style={{ margin: 0, fontSize: '14px', lineHeight: '1.5' }}>
          {message}
        </p>
      </div>
      
      {onClose && (
        <button
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            color: config.text,
            cursor: 'pointer',
            padding: '4px',
            borderRadius: '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: 0.7,
            transition: 'opacity 0.2s'
          }}
          onMouseEnter={(e) => e.currentTarget.style.opacity = 1}
          onMouseLeave={(e) => e.currentTarget.style.opacity = 0.7}
        >
          <X size={18} />
        </button>
      )}
    </div>
  );
};

export default ToastNotification;