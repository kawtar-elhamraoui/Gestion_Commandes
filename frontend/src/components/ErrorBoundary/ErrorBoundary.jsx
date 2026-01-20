import React, { Component } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      isServiceError: false,
      serviceName: null
    };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      error: error,
      isServiceError: error.message?.includes('service') || 
                     error.message?.includes('circuit') || 
                     error.message?.includes('indisponible')
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Erreur frontend:', error);
    console.error('Info erreur:', errorInfo);
    
    // Détecter le service en erreur
    const serviceMatch = error.message?.match(/service-(\w+)/i);
    if (serviceMatch) {
      this.setState({ serviceName: serviceMatch[1] });
    }
  }

  handleRetry = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      serviceName: null
    });
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '100vh',
          background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px'
        }}>
          <div style={{
            maxWidth: '600px',
            background: 'white',
            borderRadius: '16px',
            padding: '40px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
            textAlign: 'center'
          }}>
            <div style={{
              width: '80px',
              height: '80px',
              background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 25px'
            }}>
              <AlertTriangle size={36} color="white" />
            </div>

            <h2 style={{
              fontSize: '1.8rem',
              fontWeight: 'bold',
              color: '#2d3748',
              marginBottom: '15px'
            }}>
              {this.state.isServiceError ? 'Service Temporairement Indisponible' : 'Une erreur est survenue'}
            </h2>

            <div style={{
              background: '#fef3c7',
              border: '1px solid #f59e0b',
              borderRadius: '12px',
              padding: '20px',
              marginBottom: '25px'
            }}>
              <p style={{
                color: '#92400e',
                fontSize: '16px',
                lineHeight: '1.6',
                marginBottom: '15px'
              }}>
                {this.state.isServiceError 
                  ? 'Le service est temporairement indisponible. Veuillez réessayer plus tard.'
                  : 'Une erreur technique s\'est produite. Notre équipe a été notifiée.'
                }
              </p>

              {this.state.serviceName && (
                <div style={{
                  background: 'rgba(255,255,255,0.5)',
                  padding: '10px',
                  borderRadius: '8px',
                  marginTop: '10px'
                }}>
                  <strong>Service concerné :</strong>{' '}
                  <span style={{ color: '#059669', fontWeight: '600' }}>
                    {this.state.serviceName}
                  </span>
                </div>
              )}

              {process.env.NODE_ENV === 'development' && this.state.error && (
                <div style={{
                  marginTop: '15px',
                  padding: '15px',
                  background: '#f1f5f9',
                  borderRadius: '8px',
                  textAlign: 'left',
                  fontSize: '12px',
                  color: '#475569'
                }}>
                  <strong>Détails de l'erreur (dev) :</strong>
                  <pre style={{
                    marginTop: '8px',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word'
                  }}>
                    {this.state.error.toString()}
                  </pre>
                </div>
              )}
            </div>

            <div style={{
              display: 'flex',
              gap: '15px',
              justifyContent: 'center',
              flexWrap: 'wrap'
            }}>
              <button
                onClick={this.handleRetry}
                style={{
                  padding: '12px 28px',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '10px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 6px 12px rgba(102, 126, 234, 0.4)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                <RefreshCw size={20} />
                Réessayer
              </button>

              <button
                onClick={this.handleGoHome}
                style={{
                  padding: '12px 28px',
                  background: 'white',
                  color: '#667eea',
                  border: '2px solid #667eea',
                  borderRadius: '10px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#667eea';
                  e.currentTarget.style.color = 'white';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'white';
                  e.currentTarget.style.color = '#667eea';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <Home size={20} />
                Retour à l'accueil
              </button>
            </div>

            <p style={{
              marginTop: '25px',
              color: '#94a3b8',
              fontSize: '14px'
            }}>
              Code d'erreur : {Date.now().toString(36).toUpperCase()}
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;