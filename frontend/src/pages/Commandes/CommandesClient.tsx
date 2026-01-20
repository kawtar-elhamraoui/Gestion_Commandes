import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Package, Clock, CheckCircle, Truck, AlertCircle, Eye, RefreshCw, WifiOff, X } from 'lucide-react';
import api from '../../services/api';
import LoadingWithFallback from '../../components/LoadingWithFallback/LoadingWithFallback';
import ServiceFallback from '../../components/ServiceFallback/ServiceFallback';

const CommandesClient: React.FC<{ userId?: number; isFullPage?: boolean }> = ({ userId: propUserId, isFullPage = false }) => {
  const [commandes, setCommandes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<any>(null);
  const [selectedCommande, setSelectedCommande] = useState<any>(null);
  const navigate = useNavigate();
  const { id } = useParams();

  
  const effectiveUserId = propUserId || (id ? parseInt(id) : null);

  useEffect(() => {
    if (effectiveUserId) {
      fetchCommandes();
    }
  }, [effectiveUserId]);

  const fetchCommandes = async () => {
    if (!effectiveUserId) return;
    
    try {
      setLoading(true);
      setError(null);
      const response = await api.get(`/commandes/client/${effectiveUserId}`);
      console.log('Commandes client:', response.data);
      setCommandes(response.data);
    } catch (error: any) {
      console.error('Erreur:', error);
      setError({
        type: 'service_unavailable',
        message: 'Impossible de charger vos commandes. Le service est temporairement indisponible.',
        originalError: error
      });
    } finally {
      setLoading(false);
    }
  };

  // Fonction pour annuler une commande
  const handleAnnulerCommande = async (commandeId: number) => {
    if (!window.confirm('Êtes-vous sûr de vouloir annuler cette commande ? Cette action est irréversible.')) {
      return;
    }

    try {
      setLoading(true);
      const response = await api.put(`/commandes/${commandeId}/annuler-client`);
      
      if (response.data.success) {
        alert('Commande annulée avec succès !');
        // Mettre à jour localement l'état de la commande
        setCommandes(prev => prev.map(c => 
          c.id === commandeId ? { ...c, statut: 'ANNULEE' } : c
        ));
        setSelectedCommande(null);
      } else {
        alert(response.data.message || 'Erreur lors de l\'annulation');
      }
    } catch (error: any) {
      console.error('Erreur:', error);
      const errorMsg = error.response?.data?.message || 
                      error.response?.data?.error || 
                      'Impossible d\'annuler la commande. Veuillez réessayer.';
      alert('Erreur: ' + errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // Si pas d'utilisateur
  if (!effectiveUserId) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <AlertCircle size={48} style={{ color: '#ef4444', marginBottom: '20px' }} />
        <h3 style={{ fontSize: '1.2rem', color: '#64748b', marginBottom: '10px' }}>
          Utilisateur non identifié
        </h3>
        <p style={{ color: '#94a3b8' }}>
          Impossible de charger les commandes
        </p>
      </div>
    );
  }

  // Afficher le fallback si erreur
  if (error) {
    return (
      <ServiceFallback
        serviceName="service-commande"
        errorType="unavailable"
        retryAction={fetchCommandes}
        isCircuitBreaker={false}
      />
    );
  }

  // Utiliser LoadingWithFallback pour le chargement
  return (
    <LoadingWithFallback
      isLoading={loading}
      error={null}
      serviceName="service-commande"
      onRetry={fetchCommandes}
    >
      <div>
        {/* Aucune commande */}
        {!loading && commandes.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <Package size={48} style={{ color: '#cbd5e1', marginBottom: '20px' }} />
            <h3 style={{ fontSize: '1.2rem', color: '#64748b', marginBottom: '10px' }}>
              Aucune commande
            </h3>
            <p style={{ color: '#94a3b8' }}>
              Vous n'avez pas encore passé de commande
            </p>
            {!isFullPage && (
              <button
                onClick={() => navigate('/produits')}
                style={{
                  marginTop: '20px',
                  padding: '10px 20px',
                  background: '#667eea',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '14px',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 4px 6px rgba(102, 126, 234, 0.4)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                Voir les produits
              </button>
            )}
          </div>
        )}

        {/* Liste des commandes */}
        {commandes.length > 0 && (
          <>
            {isFullPage && (
              <div style={{ marginBottom: '30px' }}>
                <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: '#2d3748', marginBottom: '10px' }}>
                  Mes Commandes
                </h1>
                <p style={{ color: '#718096', fontSize: '1rem' }}>
                  Consultez l'historique et le suivi de toutes vos commandes
                </p>
              </div>
            )}
            
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              marginBottom: '20px'
            }}>
              <h3 style={{ fontSize: '1.1rem', color: '#4a5568' }}>
                {isFullPage ? `${commandes.length} commande${commandes.length > 1 ? 's' : ''}` : 'Dernières commandes'}
              </h3>
              <button
                onClick={fetchCommandes}
                style={{
                  padding: '8px 16px',
                  background: '#f1f5f9',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '14px',
                  color: '#475569',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = '#e2e8f0'}
                onMouseLeave={(e) => e.currentTarget.style.background = '#f1f5f9'}
              >
                <RefreshCw size={14} />
                Actualiser
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {commandes.map((commande) => {
                const statutColor = getStatutColor(commande.statut);
                const date = new Date(commande.dateCommande);
                const isAnnulable = commande.statut === 'EN_ATTENTE';
                
                return (
                  <div
                    key={commande.id}
                    style={{
                      border: '1px solid #e2e8f0',
                      borderRadius: '12px',
                      padding: '20px',
                      transition: 'all 0.3s ease',
                      cursor: 'pointer',
                      background: 'white',
                      position: 'relative'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = '#f8fafc'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'white'}
                    onClick={() => setSelectedCommande(
                      selectedCommande?.id === commande.id ? null : commande
                    )}
                  >
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      marginBottom: '15px'
                    }}>
                      <div>
                        <div style={{ 
                          fontWeight: '600', 
                          color: '#2d3748',
                          marginBottom: '5px',
                          fontSize: '1.1rem'
                        }}>
                          Commande #{commande.id}
                        </div>
                        <div style={{ 
                          fontSize: '14px', 
                          color: '#718096'
                        }}>
                          {date.toLocaleDateString('fr-FR', {
                            day: '2-digit',
                            month: 'long',
                            year: 'numeric'
                          })}
                        </div>
                      </div>
                      
                      <div style={{
                        padding: '6px 12px',
                        background: statutColor.bg,
                        color: statutColor.text,
                        borderRadius: '20px',
                        fontSize: '14px',
                        fontWeight: '500',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}>
                        {getStatutIcon(commande.statut)}
                        {getStatutText(commande.statut)}
                      </div>
                    </div>
                    
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: isAnnulable ? '10px' : '0'
                    }}>
                      <div style={{ fontSize: '14px', color: '#718096' }}>
                        {commande.lignes?.length || 0} article{commande.lignes?.length !== 1 ? 's' : ''}
                      </div>
                      <div style={{ 
                        fontSize: '1.2rem', 
                        fontWeight: 'bold', 
                        color: '#38a169'
                      }}>
                        {parseFloat(commande.total || 0).toFixed(2)} DH
                      </div>
                    </div>
                    
                    {/* Bouton d'annulation pour les commandes en attente */}
                    {isAnnulable && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAnnulerCommande(commande.id);
                        }}
                        style={{
                          width: '100%',
                          padding: '10px',
                          background: '#fef2f2',
                          color: '#dc2626',
                          border: '1px solid #fecaca',
                          borderRadius: '8px',
                          fontSize: '14px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '8px',
                          marginTop: '10px',
                          transition: 'all 0.3s ease'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = '#fee2e2';
                          e.currentTarget.style.transform = 'translateY(-2px)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = '#fef2f2';
                          e.currentTarget.style.transform = 'translateY(0)';
                        }}
                      >
                        <X size={16} />
                        Annuler cette commande (avant confirmation admin)
                      </button>
                    )}
                    
                    {selectedCommande?.id === commande.id && (
                      <div style={{ 
                        marginTop: '20px',
                        paddingTop: '20px',
                        borderTop: '1px solid #e2e8f0',
                        animation: 'fadeIn 0.3s ease'
                      }}>
                        <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '15px' }}>
                          Détails de la commande
                        </h4>
                        
                        {commande.adresseLivraison && (
                          <div style={{ marginBottom: '15px' }}>
                            <div style={{ fontSize: '13px', color: '#718096', marginBottom: '4px' }}>
                              Adresse de livraison
                            </div>
                            <div style={{ fontSize: '15px', color: '#4a5568' }}>
                              {commande.adresseLivraison}
                            </div>
                          </div>
                        )}
                        
                        {commande.lignes && commande.lignes.length > 0 && (
                          <div style={{ marginBottom: '15px' }}>
                            <div style={{ fontSize: '13px', color: '#718096', marginBottom: '10px' }}>
                              Articles
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                              {commande.lignes.map((ligne: any, index: number) => (
                                <div 
                                  key={index}
                                  style={{ 
                                    display: 'flex', 
                                    justifyContent: 'space-between',
                                    padding: '8px',
                                    background: '#f8fafc',
                                    borderRadius: '8px'
                                  }}
                                >
                                  <div>
                                    <div style={{ fontWeight: '500' }}>
                                      {ligne.nomProduit || `Produit #${ligne.produitId}`}
                                    </div>
                                    <div style={{ fontSize: '13px', color: '#718096' }}>
                                      {ligne.quantite} × {ligne.prixUnitaire} DH
                                    </div>
                                  </div>
                                  <div style={{ fontWeight: '600' }}>
                                    {ligne.sousTotal} DH
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        {/* Timeline du statut */}
                        <div style={{ marginTop: '20px' }}>
                          <div style={{ 
                            fontSize: '13px', 
                            color: '#718096', 
                            marginBottom: '10px',
                            fontWeight: '500'
                          }}>
                            Suivi de la commande
                          </div>
                          <div style={{
                            position: 'relative',
                            height: '40px',
                            display: 'flex',
                            alignItems: 'center'
                          }}>
                            <div style={{
                              position: 'absolute',
                              left: '0',
                              top: '50%',
                              width: '100%',
                              height: '2px',
                              background: '#e2e8f0',
                              transform: 'translateY(-50%)',
                              zIndex: 1
                            }} />
                            <div style={{
                              position: 'absolute',
                              left: '0',
                              top: '50%',
                              width: commande.statut === 'LIVREE' ? '100%' :
                                     commande.statut === 'EXPEDIEE' ? '75%' :
                                     commande.statut === 'CONFIRMEE' ? '50%' : '25%',
                              height: '2px',
                              background: '#667eea',
                              transform: 'translateY(-50%)',
                              zIndex: 2,
                              transition: 'width 0.5s ease'
                            }} />
                            
                            {['EN_ATTENTE', 'CONFIRMEE', 'EXPEDIEE', 'LIVREE'].map((step, index) => {
                              const isCompleted = ['EN_ATTENTE', 'CONFIRMEE', 'EXPEDIEE', 'LIVREE']
                                .indexOf(commande.statut) >= index;
                              
                              return (
                                <div key={step} style={{
                                  flex: 1,
                                  display: 'flex',
                                  flexDirection: 'column',
                                  alignItems: 'center',
                                  position: 'relative',
                                  zIndex: 3
                                }}>
                                  <div style={{
                                    width: '12px',
                                    height: '12px',
                                    borderRadius: '50%',
                                    background: isCompleted ? '#667eea' : '#e2e8f0',
                                    marginBottom: '6px'
                                  }} />
                                  <span style={{
                                    fontSize: '10px',
                                    fontWeight: '500',
                                    color: isCompleted ? '#4a5568' : '#a0aec0',
                                    textAlign: 'center',
                                    textTransform: 'uppercase'
                                  }}>
                                    {step.substring(0, 3)}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                        
                        {/* Bouton d'annulation dans la vue détaillée */}
                        {isAnnulable && (
                          <div style={{ marginTop: '20px', textAlign: 'center' }}>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAnnulerCommande(commande.id);
                              }}
                              style={{
                                padding: '12px 24px',
                                background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                fontSize: '16px',
                                fontWeight: '600',
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '10px',
                                transition: 'all 0.3s ease',
                                boxShadow: '0 4px 6px rgba(239, 68, 68, 0.3)'
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'translateY(-2px)';
                                e.currentTarget.style.boxShadow = '0 6px 12px rgba(239, 68, 68, 0.4)';
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = '0 4px 6px rgba(239, 68, 68, 0.3)';
                              }}
                            >
                              <X size={18} />
                              Annuler cette commande
                            </button>
                            <p style={{ 
                              fontSize: '12px', 
                              color: '#6b7280', 
                              marginTop: '8px',
                              fontStyle: 'italic'
                            }}>
                              *Vous pouvez annuler la commande tant qu'elle n'a pas été confirmée par l'admin
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Bouton "Voir toutes mes commandes" seulement dans le dashboard */}
        {!isFullPage && commandes.length > 3 && (
          <div style={{ textAlign: 'center', marginTop: '20px' }}>
            <button
              onClick={() => navigate('/mes-commandes')}
              style={{
                padding: '10px 20px',
                background: 'transparent',
                color: '#667eea',
                border: '1px solid #667eea',
                borderRadius: '8px',
                fontSize: '14px',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#667eea';
                e.currentTarget.style.color = 'white';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = '#667eea';
              }}
            >
              Voir toutes mes commandes ({commandes.length})
            </button>
          </div>
        )}
      </div>
    </LoadingWithFallback>
  );
};

// Fonctions utilitaires
const getStatutColor = (statut: string) => {
  switch(statut) {
    case 'EN_ATTENTE': return { bg: '#fef3c7', text: '#92400e' };
    case 'CONFIRMEE': return { bg: '#dbeafe', text: '#1e40af' };
    case 'EXPEDIEE': return { bg: '#ede9fe', text: '#5b21b6' };
    case 'LIVREE': return { bg: '#d1fae5', text: '#065f46' };
    case 'ANNULEE': return { bg: '#fee2e2', text: '#991b1b' };
    default: return { bg: '#f1f5f9', text: '#475569' };
  }
};

const getStatutIcon = (statut: string) => {
  switch(statut) {
    case 'EN_ATTENTE': return <Clock size={16} />;
    case 'CONFIRMEE': return <CheckCircle size={16} />;
    case 'EXPEDIEE': return <Truck size={16} />;
    case 'LIVREE': return <Package size={16} />;
    case 'ANNULEE': return <AlertCircle size={16} />;
    default: return <Clock size={16} />;
  }
};

const getStatutText = (statut: string) => {
  switch(statut) {
    case 'EN_ATTENTE': return 'En attente de confirmation';
    case 'CONFIRMEE': return 'Confirmée par l\'admin';
    case 'EXPEDIEE': return 'Expédiée';
    case 'LIVREE': return 'Livrée';
    case 'ANNULEE': return 'Annulée';
    default: return statut;
  }
};

export default CommandesClient;