import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart, Trash2, Plus, Minus, ArrowLeft, Check, AlertCircle, RefreshCw } from 'lucide-react';
import Navbar from '../components/Navigation/Navbar';
import api from '../services/api';
import { getCurrentUser } from '../services/api';
import { panierService } from '../services/panierService';
import useApiError from '../components/hooks/useApiError';
import ToastNotification from '../components/ToastNotification/ToastNotification';
import ServiceFallback from '../components/ServiceFallback/ServiceFallback';
import LoadingWithFallback from '../components/LoadingWithFallback/LoadingWithFallback';

const PanierPage: React.FC = () => {
  const [panier, setPanier] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [commandeEnCours, setCommandeEnCours] = useState(false);
  const [adresseLivraison, setAdresseLivraison] = useState('');
  const [error, setError] = useState('');
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error' | 'info' | 'warning'} | null>(null);
  const navigate = useNavigate();
  const user = getCurrentUser();
  
  
  const { error: apiError, handleApiError, clearError }: any = useApiError();

  
  useEffect(() => {
    if (user) {
      const panierData = panierService.getPanier();
      console.log('Panier chargé:', panierData);
      setPanier(panierData);
      
      if (user.adresse) {
        setAdresseLivraison(user.adresse);
      }
    } else {
      setPanier([]);
    }
  }, [user]); 

  const updateQuantite = (produitId: number, delta: number) => {
    const produit = panier.find(item => item.id === produitId);
    if (!produit) return;

    const nouvelleQuantite = produit.quantite + delta;
    
    if (nouvelleQuantite < 1) {
      if (window.confirm('Voulez-vous retirer ce produit du panier?')) {
        retirerDuPanier(produitId);
      }
      return;
    }

    
    if (produit.quantiteStock && nouvelleQuantite > produit.quantiteStock) {
      setError(`❌ Stock insuffisant pour "${produit.nom}". Il ne reste que ${produit.quantiteStock} unité(s).`);
      setToast({
        message: `Stock insuffisant pour "${produit.nom}"`,
        type: 'warning'
      });
      return;
    }

    
    const updatedPanier = panierService.updateQuantite(produitId, nouvelleQuantite);
    setPanier(updatedPanier);
    setError('');
    setToast({
      message: `Quantité de "${produit.nom}" mise à jour`,
      type: 'success'
    });
  };

  const retirerDuPanier = (produitId: number) => {
    if (window.confirm('Voulez-vous vraiment retirer ce produit du panier?')) {
      const produit = panier.find(item => item.id === produitId);
      const updatedPanier = panierService.retirerProduit(produitId);
      setPanier(updatedPanier);
      setError('');
      setToast({
        message: produit ? `"${produit.nom}" retiré du panier` : 'Produit retiré du panier',
        type: 'info'
      });
    }
  };

  const viderPanier = () => {
    if (window.confirm('Voulez-vous vraiment vider tout votre panier?')) {
      panierService.viderPanier();
      setPanier([]);
      setError('');
      setToast({
        message: 'Panier vidé avec succès',
        type: 'info'
      });
    }
  };

  const calculerTotal = () => {
    return panier.reduce((total, item) => {
      const prix = parseFloat(item.prix) || 0;
      const quantite = parseInt(item.quantite) || 0;
      return total + (prix * quantite);
    }, 0);
  };

  const passerCommande = async () => {
    setError('');
    clearError();
    
    if (!user) {
      setToast({
        message: 'Veuillez vous connecter pour passer une commande',
        type: 'warning'
      });
      setTimeout(() => navigate('/login'), 1000);
      return;
    }

    if (panier.length === 0) {
      setError('Votre panier est vide!');
      setToast({
        message: 'Votre panier est vide!',
        type: 'warning'
      });
      return;
    }

    if (!adresseLivraison.trim()) {
      setError('Veuillez saisir une adresse de livraison');
      setToast({
        message: 'Veuillez saisir une adresse de livraison',
        type: 'warning'
      });
      return;
    }

    
    const produitsEnRupture = panier.filter(item => {
      const quantiteDemandee = parseInt(item.quantite);
      const quantiteDisponible = parseInt(item.quantiteStock) || 999;
      return quantiteDemandee > quantiteDisponible;
    });

    if (produitsEnRupture.length > 0) {
      const message = produitsEnRupture.map(p => 
        `• ${p.nom}: ${p.quantite} demandé(s), ${p.quantiteStock || 'N/A'} disponible(s)`
      ).join('\n');
      setError(`Stock insuffisant:\n${message}`);
      setToast({
        message: 'Stock insuffisant pour certains produits',
        type: 'error'
      });
      return;
    }

    const commandeRequest = {
      clientId: user.id,
      adresseLivraison: adresseLivraison.trim(),
      lignes: panier.map(item => ({
        produitId: item.id,
        quantite: parseInt(item.quantite),
        prixUnitaire: parseFloat(item.prix),
        nomProduit: item.nom
      }))
    };

    console.log('Envoi de la commande:', commandeRequest);

    try {
      setCommandeEnCours(true);
      setLoading(true);
      
      const response = await api.post(
        '/commandes',
        commandeRequest
      );
      
      setToast({
        message: `✅ Commande passée avec succès!\nNuméro: ${response.data.id}\nTotal: ${(calculerTotal() * 1.20).toFixed(2)} DH`,
        type: 'success'
      });
      
      
      panierService.viderPanier();
      setPanier([]);
      
      
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);
      
    } catch (error: any) {
      console.error('Erreur détaillée:', error);
      handleApiError(error, 'service-commande');
      
      let message = 'Erreur lors de la commande';
      if (error.response?.data?.message) {
        message = error.response.data.message;
      } else if (error.response?.data) {
        message = typeof error.response.data === 'string' 
          ? error.response.data 
          : JSON.stringify(error.response.data);
      } else if (error.message) {
        message = error.message;
      }
      
      setError(`❌ ${message}`);
      setToast({
        message: 'Erreur lors du passage de commande',
        type: 'error'
      });
    } finally {
      setCommandeEnCours(false);
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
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
        
        {/* Afficher ServiceFallback si erreur API - CORRIGÉ */}
        {apiError && (
          <div style={{ padding: '40px' }}>
            <ServiceFallback
              serviceName="Service Commande"
              errorType={apiError?.type || 'unavailable'}
              isCircuitBreaker={apiError?.type === 'unavailable'}
              retryAction={() => {
                clearError();
                navigate('/login');
              }}
            />
          </div>
        )}
        
        {!apiError && (
          <div style={{ 
            maxWidth: '1200px', 
            margin: '0 auto', 
            padding: '30px 20px' 
          }}>
            <div style={{ 
              maxWidth: '600px', 
              margin: '100px auto', 
              textAlign: 'center',
              padding: '40px',
              background: 'white',
              borderRadius: '16px',
              boxShadow: '0 25px 50px rgba(0, 0, 0, 0.2)'
            }}>
              <div style={{
                width: '80px',
                height: '80px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 25px'
              }}>
                <ShoppingCart size={36} color="white" />
              </div>
              <h2 style={{ 
                fontSize: '28px',
                fontWeight: 'bold',
                color: '#2d3748',
                marginBottom: '15px'
              }}>
                Connexion requise
              </h2>
              <p style={{
                color: '#718096',
                fontSize: '16px',
                lineHeight: '1.6',
                marginBottom: '30px'
              }}>
                Vous devez être connecté pour accéder à votre panier.
              </p>
              <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <button
                  onClick={() => navigate('/login')}
                  style={{
                    padding: '14px 32px',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '12px',
                    fontSize: '16px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    boxShadow: '0 10px 20px rgba(102, 126, 234, 0.3)'
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 15px 30px rgba(102, 126, 234, 0.4)';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 10px 20px rgba(102, 126, 234, 0.3)';
                  }}
                >
                  Se connecter
                </button>
                <button
                  onClick={() => navigate('/register')}
                  style={{
                    padding: '14px 32px',
                    background: 'white',
                    color: '#667eea',
                    border: '2px solid #667eea',
                    borderRadius: '12px',
                    fontSize: '16px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.background = '#f8fafc';
                    e.currentTarget.style.transform = 'translateY(-2px)';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.background = 'white';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  S'inscrire
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  const totalArticles = panier.reduce((total, item) => total + item.quantite, 0);
  const total = calculerTotal();

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'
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
        maxWidth: '1200px', 
        margin: '0 auto', 
        padding: '30px 20px' 
      }}>
        {/* Loading avec gestion d'erreurs - CORRIGÉ */}
        <LoadingWithFallback
          isLoading={loading || commandeEnCours}
          error={apiError}
          serviceName="Service Panier"
          onRetry={() => {
            clearError();
            if (panier.length > 0 && adresseLivraison) {
              passerCommande();
            }
          }}
          timeout={10000}
        >
          <>
            {/* En-tête */}
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '20px',
              marginBottom: '30px'
            }}>
              <div>
                <h1 style={{ 
                  fontSize: '2.8rem',
                  fontWeight: 'bold',
                  color: '#2d3748',
                  marginBottom: '10px',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent'
                }}>
                  Mon Panier
                </h1>
                <p style={{ 
                  fontSize: '1.1rem',
                  color: '#4a5568',
                  maxWidth: '600px'
                }}>
                  {totalArticles} article{totalArticles !== 1 ? 's' : ''} dans votre panier
                </p>
              </div>
              
            </div>

             
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: '1fr 350px',
              gap: '30px'
            }}>
              {/* Liste des articles */}
              <div style={{
                background: 'white',
                borderRadius: '16px',
                padding: '30px',
                boxShadow: '0 8px 30px rgba(0, 0, 0, 0.08)'
              }}>
                {panier.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                    <div style={{
                      width: '100px',
                      height: '100px',
                      margin: '0 auto 25px',
                      background: 'linear-gradient(135deg, #667eea20 0%, #764ba220 100%)',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <ShoppingCart size={48} color="#667eea" />
                    </div>
                    <h3 style={{ 
                      fontSize: '1.8rem', 
                      fontWeight: '600', 
                      color: '#2d3748', 
                      marginBottom: '15px' 
                    }}>
                      Votre panier est vide
                    </h3>
                    <p style={{ 
                      color: '#718096',
                      fontSize: '16px',
                      maxWidth: '400px',
                      margin: '0 auto 30px',
                      lineHeight: '1.6'
                    }}>
                      Ajoutez des produits depuis la boutique pour commencer vos achats
                    </p>
                    <button
                      onClick={() => navigate('/produits')}
                      style={{
                        padding: '14px 32px',
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '12px',
                        fontSize: '16px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        boxShadow: '0 4px 6px rgba(102, 126, 234, 0.3)'
                      }}
                      onMouseOver={(e) => {
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = '0 6px 12px rgba(102, 126, 234, 0.4)';
                      }}
                      onMouseOut={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 4px 6px rgba(102, 126, 234, 0.3)';
                      }}
                    >
                      Voir les produits
                    </button>
                  </div>
                ) : (
                  <>
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '25px'
                    }}>
                      <h2 style={{ 
                        fontSize: '1.8rem', 
                        fontWeight: '600', 
                        color: '#2d3748',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px'
                      }}>
                        <div style={{
                          padding: '10px',
                          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                          borderRadius: '10px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          <ShoppingCart size={22} color="white" />
                        </div>
                        Articles dans le panier ({totalArticles})
                      </h2>
                      <div style={{ display: 'flex', gap: '10px' }}>
                        <button
                          onClick={() => {
                            const panierData = panierService.getPanier();
                            setPanier(panierData);
                            setToast({
                              message: 'Panier actualisé',
                              type: 'info'
                            });
                          }}
                          style={{
                            padding: '10px 18px',
                            background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '10px',
                            fontSize: '14px',
                            fontWeight: '600',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            transition: 'all 0.3s ease'
                          }}
                          onMouseOver={(e) => {
                            e.currentTarget.style.transform = 'translateY(-2px)';
                            e.currentTarget.style.boxShadow = '0 4px 6px rgba(59, 130, 246, 0.4)';
                          }}
                          onMouseOut={(e) => {
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow = 'none';
                          }}
                        >
                          <RefreshCw size={16} />
                          Actualiser
                        </button>
                        <button
                          onClick={viderPanier}
                          style={{
                            padding: '10px 18px',
                            background: 'linear-gradient(135deg, #fed7d7 0%, #feb2b2 100%)',
                            color: '#c53030',
                            border: 'none',
                            borderRadius: '10px',
                            fontSize: '14px',
                            fontWeight: '600',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            transition: 'all 0.3s ease'
                          }}
                          onMouseOver={(e) => {
                            e.currentTarget.style.transform = 'translateY(-2px)';
                            e.currentTarget.style.boxShadow = '0 4px 6px rgba(254, 178, 178, 0.4)';
                          }}
                          onMouseOut={(e) => {
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow = 'none';
                          }}
                        >
                          <Trash2 size={16} />
                          Vider le panier
                        </button>
                      </div>
                    </div>

                    {/* Liste des articles */}
                    <div style={{ 
                      maxHeight: '500px', 
                      overflowY: 'auto',
                      paddingRight: '10px'
                    }}>
                      {panier.map((item, index) => {
                        const prix = parseFloat(item.prix) || 0;
                        const quantite = parseInt(item.quantite) || 1;
                        const quantiteStock = parseInt(item.quantiteStock) || 999;
                        const sousTotal = prix * quantite;
                        const stockFaible = quantiteStock < 5;
                        const ruptureStock = quantiteStock === 0;
                        
                        return (
                          <div 
                            key={`${item.id}-${index}`} 
                            style={{
                              display: 'flex',
                              gap: '20px',
                              padding: '20px',
                              borderBottom: '1px solid #e2e8f0',
                              alignItems: 'center',
                              transition: 'all 0.3s ease'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.background = '#f8fafc'}
                            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                          >
                            {/* Image */}
                            <div style={{
                              width: '100px',
                              height: '100px',
                              background: item.imageUrl 
                                ? `url(${item.imageUrl}) center/cover no-repeat`
                                : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                              borderRadius: '12px',
                              flexShrink: 0,
                              position: 'relative',
                              overflow: 'hidden'
                            }}>
                              {!item.imageUrl && (
                                <div style={{
                                  position: 'absolute',
                                  top: '50%',
                                  left: '50%',
                                  transform: 'translate(-50%, -50%)',
                                  color: 'white',
                                  fontWeight: 'bold',
                                  fontSize: '24px'
                                }}>
                                  {item.nom?.charAt(0).toUpperCase() || 'P'}
                                </div>
                              )}
                            </div>
                            
                            {/* Informations */}
                            <div style={{ flex: 1 }}>
                              <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'flex-start',
                                marginBottom: '10px'
                              }}>
                                <div>
                                  <h4 style={{ 
                                    fontSize: '1.2rem', 
                                    fontWeight: '600', 
                                    color: '#2d3748',
                                    marginBottom: '5px'
                                  }}>
                                    {item.nom || 'Produit sans nom'}
                                  </h4>
                                  <p style={{ 
                                    color: '#718096', 
                                    fontSize: '14px',
                                    marginBottom: '10px',
                                    maxWidth: '400px',
                                    lineHeight: '1.5'
                                  }}>
                                    {item.description?.substring(0, 80) || 'Pas de description'}
                                    {item.description && item.description.length > 80 ? '...' : ''}
                                  </p>
                                </div>
                                <div style={{ 
                                  fontSize: '1.4rem', 
                                  fontWeight: 'bold', 
                                  color: '#38a169',
                                  textAlign: 'right'
                                }}>
                                  {prix.toFixed(2)} DH
                                </div>
                              </div>
                              
                              <div style={{ 
                                display: 'flex', 
                                justifyContent: 'space-between',
                                alignItems: 'center'
                              }}>
                                <div style={{ 
                                  display: 'flex', 
                                  alignItems: 'center',
                                  gap: '15px'
                                }}>
                                  {/* Contrôle quantité */}
                                  <div style={{ 
                                    display: 'flex', 
                                    alignItems: 'center',
                                    border: '2px solid #e2e8f0',
                                    borderRadius: '10px',
                                    overflow: 'hidden',
                                    background: '#f8fafc'
                                  }}>
                                    <button
                                      onClick={() => updateQuantite(item.id, -1)}
                                      disabled={quantite <= 1}
                                      style={{
                                        padding: '10px 15px',
                                        background: quantite <= 1 ? '#f8fafc' : '#edf2f7',
                                        border: 'none',
                                        cursor: quantite <= 1 ? 'not-allowed' : 'pointer',
                                        color: quantite <= 1 ? '#cbd5e0' : '#4a5568',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        transition: 'all 0.2s ease'
                                      }}
                                      onMouseOver={(e) => {
                                        if (quantite > 1) {
                                          e.currentTarget.style.background = '#e2e8f0';
                                        }
                                      }}
                                      onMouseOut={(e) => {
                                        if (quantite > 1) {
                                          e.currentTarget.style.background = '#edf2f7';
                                        }
                                      }}
                                    >
                                      <Minus size={16} />
                                    </button>
                                    <span style={{ 
                                      padding: '10px 25px',
                                      fontSize: '16px',
                                      fontWeight: '600',
                                      color: '#2d3748',
                                      minWidth: '60px',
                                      textAlign: 'center'
                                    }}>
                                      {quantite}
                                    </span>
                                    <button
                                      onClick={() => updateQuantite(item.id, 1)}
                                      disabled={quantite >= quantiteStock}
                                      style={{
                                        padding: '10px 15px',
                                        background: quantite >= quantiteStock ? '#f8fafc' : '#edf2f7',
                                        border: 'none',
                                        cursor: quantite >= quantiteStock ? 'not-allowed' : 'pointer',
                                        color: quantite >= quantiteStock ? '#cbd5e0' : '#4a5568',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        transition: 'all 0.2s ease'
                                      }}
                                      onMouseOver={(e) => {
                                        if (quantite < quantiteStock) {
                                          e.currentTarget.style.background = '#e2e8f0';
                                        }
                                      }}
                                      onMouseOut={(e) => {
                                        if (quantite < quantiteStock) {
                                          e.currentTarget.style.background = '#edf2f7';
                                        }
                                      }}
                                    >
                                      <Plus size={16} />
                                    </button>
                                  </div>
                                  
                                  {/* Bouton supprimer */}
                                  <button
                                    onClick={() => retirerDuPanier(item.id)}
                                    style={{
                                      padding: '10px',
                                      background: 'none',
                                      border: 'none',
                                      cursor: 'pointer',
                                      color: '#e53e3e',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      transition: 'all 0.2s ease',
                                      borderRadius: '8px'
                                    }}
                                    onMouseOver={(e) => {
                                      e.currentTarget.style.background = '#fed7d7';
                                    }}
                                    onMouseOut={(e) => {
                                      e.currentTarget.style.background = 'none';
                                    }}
                                  >
                                    <Trash2 size={18} />
                                  </button>
                                </div>
                                
                                {/* Prix total pour cet article */}
                                <div style={{ 
                                  fontSize: '1.5rem', 
                                  fontWeight: 'bold', 
                                  color: '#2d3748',
                                  minWidth: '100px',
                                  textAlign: 'right'
                                }}>
                                  {sousTotal.toFixed(2)} DH
                                </div>
                              </div>
                              
                              {/* Indicateur de stock */}
                              {(stockFaible || ruptureStock) && (
                                <div style={{
                                  marginTop: '10px',
                                  padding: '8px 12px',
                                  borderRadius: '8px',
                                  fontSize: '13px',
                                  fontWeight: '500',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '8px',
                                  background: ruptureStock 
                                    ? 'linear-gradient(135deg, #fed7d7 0%, #feb2b2 100%)'
                                    : 'linear-gradient(135deg, #feebc8 0%, #fed7d2 100%)',
                                  color: ruptureStock ? '#742a2a' : '#7b341e',
                                  maxWidth: 'fit-content'
                                }}>
                                  <AlertCircle size={14} />
                                  {ruptureStock 
                                    ? '⚠️ Rupture de stock - Ce produit n\'est plus disponible' 
                                    : `⚠️ Stock faible - Seulement ${quantiteStock} unité(s) disponible(s)`}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>

              {/* Récapitulatif et commande */}
              <div style={{
                background: 'white',
                borderRadius: '16px',
                padding: '30px',
                boxShadow: '0 8px 30px rgba(0, 0, 0, 0.08)',
                height: 'fit-content',
                position: 'sticky',
                top: '30px'
              }}>
                <h2 style={{ 
                  fontSize: '1.8rem', 
                  fontWeight: '600', 
                  color: '#2d3748',
                  marginBottom: '25px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px'
                }}>
                  <div style={{
                    padding: '10px',
                    background: 'linear-gradient(135deg, #38a169 0%, #2f855a 100%)',
                    borderRadius: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <Check size={22} color="white" />
                  </div>
                  Récapitulatif
                </h2>
                
                {/* Informations client */}
                <div style={{ marginBottom: '25px' }}>
                  <h3 style={{ 
                    fontSize: '1.2rem', 
                    fontWeight: '600', 
                    color: '#2d3748',
                    marginBottom: '15px'
                  }}>
                    Informations de livraison
                  </h3>
                  
                  <div style={{ 
                    background: '#f8fafc',
                    borderRadius: '12px',
                    padding: '15px',
                    marginBottom: '20px'
                  }}>
                    <div style={{ 
                      color: '#718096', 
                      fontSize: '13px', 
                      marginBottom: '5px',
                      fontWeight: '500'
                    }}>
                      Client
                    </div>
                    <div style={{ 
                      fontWeight: '600', 
                      color: '#2d3748',
                      fontSize: '16px',
                      marginBottom: '3px'
                    }}>
                      {user.nom}
                    </div>
                    <div style={{ 
                      fontSize: '14px', 
                      color: '#718096',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}>
                      {user.email}
                    </div>
                  </div>
                  
                  <div style={{ marginBottom: '20px' }}>
                    <label style={{ 
                      display: 'block', 
                      color: '#4a5568', 
                      fontSize: '14px',
                      fontWeight: '600',
                      marginBottom: '10px'
                    }}>
                      Adresse de livraison *
                    </label>
                    <textarea
                      value={adresseLivraison}
                      onChange={(e) => setAdresseLivraison(e.target.value)}
                      placeholder="Ex: 123 Rue de la République, 75001 Paris..."
                      rows={3}
                      style={{
                        width: '100%',
                        padding: '14px',
                        border: '2px solid #e2e8f0',
                        borderRadius: '10px',
                        fontSize: '14px',
                        resize: 'vertical',
                        transition: 'all 0.3s ease',
                        outline: 'none',
                        background: '#f8fafc',
                        fontFamily: 'inherit'
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = '#667eea';
                        e.target.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = '#e2e8f0';
                        e.target.style.boxShadow = 'none';
                      }}
                    />
                    <div style={{ 
                      fontSize: '12px', 
                      color: '#a0aec0',
                      marginTop: '8px'
                    }}>
                      Cette adresse sera utilisée pour la livraison de votre commande
                    </div>
                  </div>
                </div>
                
                {/* Détails du panier */}
                <div style={{ 
                  borderTop: '2px solid #e2e8f0', 
                  borderBottom: '2px solid #e2e8f0',
                  padding: '20px 0',
                  marginBottom: '25px'
                }}>
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between',
                    marginBottom: '12px'
                  }}>
                    <span style={{ color: '#718096', fontSize: '15px' }}>
                      Sous-total ({totalArticles} article{totalArticles !== 1 ? 's' : ''})
                    </span>
                    <span style={{ fontWeight: '600', fontSize: '15px' }}>
                      {total.toFixed(2)} DH
                    </span>
                  </div>
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between',
                    marginBottom: '12px'
                  }}>
                    <span style={{ color: '#718096', fontSize: '15px' }}>Livraison</span>
                    <span style={{ fontWeight: '600', color: '#38a169', fontSize: '15px' }}>
                      Gratuite
                    </span>
                  </div>
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between',
                    marginBottom: '12px'
                  }}>
                    <span style={{ color: '#718096', fontSize: '15px' }}>TVA (20%)</span>
                    <span style={{ fontWeight: '600', fontSize: '15px' }}>
                      {(total * 0.20).toFixed(2)} DH
                    </span>
                  </div>
                </div>
                
                {/* Total */}
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '30px'
                }}>
                  <span style={{ 
                    fontSize: '1.4rem', 
                    fontWeight: '700', 
                    color: '#2d3748'
                  }}>
                    Total TTC
                  </span>
                  <span style={{ 
                    fontSize: '2rem', 
                    fontWeight: 'bold', 
                    color: '#38a169',
                    textShadow: '0 2px 4px rgba(56, 161, 105, 0.2)'
                  }}>
                    {(total * 1.20).toFixed(2)} DH
                  </span>
                </div>
                
                {/* Bouton commander */}
                <button
                  onClick={passerCommande}
                  disabled={panier.length === 0 || commandeEnCours || !adresseLivraison.trim()}
                  style={{
                    width: '100%',
                    padding: '18px',
                    background: panier.length === 0 || !adresseLivraison.trim()
                      ? 'linear-gradient(135deg, #cbd5e0 0%, #a0aec0 100%)'
                      : 'linear-gradient(135deg, #38a169 0%, #2f855a 100%)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '12px',
                    fontSize: '18px',
                    fontWeight: '600',
                    cursor: panier.length === 0 || commandeEnCours || !adresseLivraison.trim() 
                      ? 'not-allowed' 
                      : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '12px',
                    transition: 'all 0.3s ease',
                    boxShadow: panier.length === 0 || !adresseLivraison.trim()
                      ? 'none'
                      : '0 10px 20px rgba(56, 161, 105, 0.3)'
                  }}
                  onMouseOver={(e) => {
                    if (panier.length > 0 && adresseLivraison.trim() && !commandeEnCours) {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 15px 30px rgba(56, 161, 105, 0.4)';
                    }
                  }}
                  onMouseOut={(e) => {
                    if (panier.length > 0 && adresseLivraison.trim() && !commandeEnCours) {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 10px 20px rgba(56, 161, 105, 0.3)';
                    }
                  }}
                >
                  {commandeEnCours ? (
                    <>
                      <div style={{
                        width: '20px',
                        height: '20px',
                        border: '2px solid rgba(255,255,255,0.3)',
                        borderTopColor: 'white',
                        borderRadius: '50%',
                        animation: 'spin 1s linear infinite'
                      }} />
                      Traitement en cours...
                    </>
                  ) : (
                    <>
                      <Check size={22} />
                      Passer la commande
                    </>
                  )}
                </button>
                
                <div style={{ 
                  marginTop: '25px', 
                  fontSize: '12px', 
                  color: '#a0aec0',
                  textAlign: 'center',
                  lineHeight: '1.5'
                }}>
                  En passant commande, vous acceptez nos conditions générales de vente et notre politique de confidentialité.
                </div>
              </div>
            </div>
          </>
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
            from { opacity: 0; }
            to { opacity: 1; }
          }
          
          /* Barre de défilement stylisée */
          ::-webkit-scrollbar {
            width: 8px;
          }
          
          ::-webkit-scrollbar-track {
            background: #f1f1f1;
            borderRadius: 4px;
          }
          
          ::-webkit-scrollbar-thumb {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            borderRadius: 4px;
          }
          
          ::-webkit-scrollbar-thumb:hover {
            background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
          }
        `}
      </style>
    </div>
  );
};

export default PanierPage;