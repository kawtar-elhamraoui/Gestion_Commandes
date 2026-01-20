import { useState, useCallback } from 'react';
import axios from 'axios';


export const ErrorTypes = {
  UNKNOWN: 'unknown',
  CANCELLED: 'cancelled',
  TIMEOUT: 'timeout',
  NETWORK: 'network',
  UNAVAILABLE: 'unavailable',
  RATE_LIMIT: 'rate_limit',
  SERVER_ERROR: 'server_error',
  CLIENT_ERROR: 'client_error',
  UNAUTHORIZED: 'unauthorized',
  NOT_FOUND: 'not_found',
  BAD_REQUEST: 'bad_request'
};

export const ErrorConfig = {
  unknown: { icon: null, title: 'Erreur inconnue', color: '#64748b' },
  cancelled: { icon: null, title: 'Requête annulée', color: '#94a3b8' },
  timeout: { icon: null, title: 'Délai dépassé', color: '#3b82f6' },
  network: { icon: null, title: 'Problème réseau', color: '#ef4444' },
  unavailable: { icon: null, title: 'Service indisponible', color: '#f59e0b' },
  rate_limit: { icon: null, title: 'Trop de requêtes', color: '#8b5cf6' },
  server_error: { icon: null, title: 'Erreur serveur', color: '#dc2626' },
  client_error: { icon: null, title: 'Erreur client', color: '#059669' },
  unauthorized: { icon: null, title: 'Non autorisé', color: '#f97316' },
  not_found: { icon: null, title: 'Non trouvé', color: '#6b7280' },
  bad_request: { icon: null, title: 'Requête invalide', color: '#8b5cf6' }
};

const useApiError = () => {
  const [error, setError] = useState(null);
  const [isCircuitBreakerActive, setIsCircuitBreakerActive] = useState(false);
  const [serviceStatus, setServiceStatus] = useState({});

  const handleApiError = useCallback((error, serviceName) => {
    console.error(`Erreur API ${serviceName}:`, error);

    let errorDetails = {
      type: ErrorTypes.UNKNOWN,
      message: 'Une erreur est survenue',
      service: serviceName,
      timestamp: new Date().toISOString(),
      originalError: error,
      shouldShowFallback: false
    };

    
    if (axios.isCancel(error)) {
      errorDetails.type = ErrorTypes.CANCELLED;
      errorDetails.message = 'Requête annulée';
      errorDetails.shouldShowFallback = false;
    } else if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
      errorDetails.type = ErrorTypes.TIMEOUT;
      errorDetails.message = 'Le service met trop de temps à répondre';
      errorDetails.shouldShowFallback = true;
    } else if (!error.response) {
      errorDetails.type = ErrorTypes.NETWORK;
      errorDetails.message = 'Problème de connexion réseau';
      errorDetails.shouldShowFallback = true;
    } else {
      
      const status = error.response.status;
      const serverMessage = error.response.data?.message || '';
      
      
      switch(status) {
        case 401:
          errorDetails.type = ErrorTypes.UNAUTHORIZED;
          errorDetails.message = serverMessage || 'Email ou mot de passe incorrect';
          errorDetails.shouldShowFallback = false; // Pas un problème de service
          break;
          
        case 403:
          errorDetails.type = ErrorTypes.UNAUTHORIZED;
          errorDetails.message = serverMessage || 'Accès non autorisé';
          errorDetails.shouldShowFallback = false;
          break;
          
        case 404:
          errorDetails.type = ErrorTypes.NOT_FOUND;
          errorDetails.message = serverMessage || 'Ressource non trouvée';
          errorDetails.shouldShowFallback = false;
          break;
          
        case 400:
          errorDetails.type = ErrorTypes.BAD_REQUEST;
          errorDetails.message = serverMessage || 'Requête invalide';
          errorDetails.shouldShowFallback = false;
          break;
          
        case 429:
          errorDetails.type = ErrorTypes.RATE_LIMIT;
          errorDetails.message = 'Trop de requêtes, veuillez patienter';
          errorDetails.shouldShowFallback = false;
          break;
          
        case 503:
          errorDetails.type = ErrorTypes.UNAVAILABLE;
          errorDetails.message = 'Service temporairement indisponible';
          errorDetails.shouldShowFallback = true; 
          setIsCircuitBreakerActive(true);
          break;
          
        case 500:
        case 502:
        case 504:
          errorDetails.type = ErrorTypes.SERVER_ERROR;
          errorDetails.message = 'Erreur serveur interne';
          errorDetails.shouldShowFallback = true;
          break;
          
        default:
          if (status >= 500) {
            errorDetails.type = ErrorTypes.SERVER_ERROR;
            errorDetails.message = 'Erreur serveur interne';
            errorDetails.shouldShowFallback = true;
          } else if (status >= 400) {
            errorDetails.type = ErrorTypes.CLIENT_ERROR;
            errorDetails.message = serverMessage || 'Erreur de requête';
            errorDetails.shouldShowFallback = false;
          }
      }
    }

    
    if (errorDetails.shouldShowFallback) {
      setServiceStatus(prev => ({
        ...prev,
        [serviceName]: {
          status: 'error',
          lastError: errorDetails,
          lastUpdate: new Date().toISOString()
        }
      }));
    }

    setError(errorDetails);
    return errorDetails;
  }, []);

  const clearError = useCallback(() => {
    setError(null);
    setIsCircuitBreakerActive(false);
  }, []);

  const updateServiceStatus = useCallback((serviceName, status) => {
    setServiceStatus(prev => ({
      ...prev,
      [serviceName]: {
        status,
        lastUpdate: new Date().toISOString()
      }
    }));
  }, []);

  const getServiceStatus = useCallback((serviceName) => {
    return serviceStatus[serviceName] || { status: 'unknown' };
  }, [serviceStatus]);

  const getErrorConfig = (errorType) => {
    return ErrorConfig[errorType] || ErrorConfig.unknown;
  };

  
  const shouldShowServiceFallback = useCallback(() => {
    return error && error.shouldShowFallback;
  }, [error]);

  return {
    error,
    isCircuitBreakerActive,
    serviceStatus,
    handleApiError,
    clearError,
    updateServiceStatus,
    getServiceStatus,
    getErrorConfig,
    shouldShowServiceFallback, 
    ErrorTypes
  };
};

export default useApiError;