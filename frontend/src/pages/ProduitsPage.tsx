// ProduitsPage.tsx (version modifiée)
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart, Search, Filter, Star } from 'lucide-react';
import Navbar from '../components/Navigation/Navbar';
import api from '../services/api';
import { getCurrentUser } from '../services/api';
import { panierService } from '../services/panierService';
import LoadingWithFallback from '../components/LoadingWithFallback/LoadingWithFallback';
import useApiError from '../components/hooks/useApiError';
import ToastNotification from '../components/ToastNotification/ToastNotification';

const ProduitsPage: React.FC = () => {
  const [produits, setProduits] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategorie, setSelectedCategorie] = useState('');
  const [categories, setCategories] = useState<string[]>([]);
  const [panierItemsCount, setPanierItemsCount] = useState(0);
  const [user, setUser] = useState<any>(null);
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error' | 'info' | 'warning'} | null>(null);
  
  const navigate = useNavigate();
  const { error: apiError, handleApiError, clearError } = useApiError();

  useEffect(() => {
    const currentUser = getCurrentUser();
    setUser(currentUser);
    
    
    if (currentUser) {
      const count = panierService.compterArticles();
      setPanierItemsCount(count);
    }
    
    fetchProduits();
  }, []);

  const fetchProduits = async () => {
    try {
      setLoading(true);
      clearError();
      
      const response = await api.get('/produits/disponibles');
      setProduits(response.data);
      
      
      const uniqueCategories = Array.from(
        new Set(response.data.map((p: any) => p.categorie).filter(Boolean))
      ) as string[];
      setCategories(uniqueCategories);
      
    } catch (error: any) {
      console.error('Erreur:', error);
      handleApiError(error, 'service-produit');
      setToast({
        message: 'Erreur lors du chargement des produits',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (produit: any) => {
    try {
      
      panierService.ajouterProduit(produit);
      
      
      const count = panierService.compterArticles();
      setPanierItemsCount(count);
      
      
      setToast({
        message: `✅ ${produit.nom} ajouté au panier!`,
        type: 'success'
      });
      
    } catch (error: any) {
      console.error('Erreur lors de l\'ajout au panier:', error);
      
      if (error.message === 'Utilisateur non connecté') {
        setToast({
          message: 'Veuillez vous connecter pour ajouter des articles au panier',
          type: 'warning'
        });
        setTimeout(() => navigate('/login'), 1500);
      } else {
        setToast({
          message: '❌ Erreur: ' + error.message,
          type: 'error'
        });
      }
    }
  };

  const handleGoToCart = () => {
    if (!user) {
      setToast({
        message: 'Veuillez vous connecter pour accéder à votre panier',
        type: 'warning'
      });
      setTimeout(() => navigate('/login'), 1500);
      return;
    }
    navigate('/panier');
  };

  const filteredProduits = produits.filter(produit => {
    const matchesSearch = produit.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         produit.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategorie = !selectedCategorie || produit.categorie === selectedCategorie;
    return matchesSearch && matchesCategorie;
  });

  const calculateTotalPanier = () => {
    if (!user) return 0;
    
    const panier = panierService.getPanier();
    return panier.reduce((total: number, item: { prix: string; quantite: string; }) => {
      const prix = parseFloat(item.prix) || 0;
      const quantite = parseInt(item.quantite) || 0;
      return total + (prix * quantite);
    }, 0);
  };

  const totalPanierValue = calculateTotalPanier();

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
      <Navbar />
      
      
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
      
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '30px 20px' }}>
        
        <LoadingWithFallback
          isLoading={loading}
          error={apiError}
          serviceName="Catalogue"
          onRetry={fetchProduits}
          timeout={10000}
        >
          <>
            
            <div style={{
              background: 'white',
              borderRadius: '16px',
              padding: '30px',
              marginBottom: '40px',
              boxShadow: '0 8px 30px rgba(0, 0, 0, 0.08)'
            }}>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center', 
                flexWrap: 'wrap', 
                gap: '20px',
                marginBottom: '20px'
              }}>
                <div>
                  <h1 style={{ 
                    fontSize: '2.5rem', 
                    fontWeight: 'bold', 
                    color: '#2d3748',
                    marginBottom: '10px',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent'
                  }}>
                    Notre Catalogue
                  </h1>
                  <p style={{ 
                    fontSize: '1.1rem',
                    color: '#4a5568',
                    maxWidth: '600px'
                  }}>
                    {filteredProduits.length} produits disponibles
                  </p>
                </div>
                
                <div style={{ 
                  display: 'flex', 
                  gap: '20px', 
                  alignItems: 'center',
                  flexWrap: 'wrap'
                }}>
                  <div style={{ position: 'relative' }}>
                    <Search size={22} style={{
                      position: 'absolute',
                      left: '15px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: '#a0aec0'
                    }} />
                    <input
                      type="text"
                      placeholder="Rechercher un produit..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '14px 14px 14px 50px',
                        border: '2px solid #e2e8f0',
                        borderRadius: '12px',
                        fontSize: '16px',
                        transition: 'all 0.3s ease',
                        outline: 'none'
                      }}
                      onFocus={(e) => e.target.style.borderColor = '#667eea'}
                      onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                    />
                  </div>
                  
                  <div style={{ position: 'relative' }}>
                    <button
                      onClick={handleGoToCart}
                      style={{
                        padding: '14px 28px',
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '12px',
                        fontSize: '16px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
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
                      <ShoppingCart size={20} />
                      Panier
                      {panierItemsCount > 0 && (
                        <span style={{
                          background: 'rgba(255, 255, 255, 0.2)',
                          color: 'white',
                          borderRadius: '12px',
                          padding: '4px 12px',
                          fontSize: '14px',
                          fontWeight: 'bold',
                          minWidth: '24px'
                        }}>
                          {panierItemsCount}
                        </span>
                      )}
                    </button>
                    {totalPanierValue > 0 && (
                      <div style={{
                        position: 'absolute',
                        top: '-8px',
                        right: '-8px',
                        background: 'linear-gradient(135deg, #ff416c 0%, #ff4b2b 100%)',
                        color: 'white',
                        borderRadius: '12px',
                        padding: '2px 8px',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)'
                      }}>
                        {totalPanierValue.toFixed(2)} DH
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              
              {categories.length > 0 && (
                <div style={{ 
                  marginTop: '20px', 
                  display: 'flex', 
                  gap: '10px', 
                  flexWrap: 'wrap',
                  paddingTop: '20px',
                  borderTop: '1px solid #e2e8f0'
                }}>
                  <button
                    onClick={() => setSelectedCategorie('')}
                    style={{
                      padding: '10px 20px',
                      background: !selectedCategorie 
                        ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' 
                        : '#f8fafc',
                      color: !selectedCategorie ? 'white' : '#4a5568',
                      border: !selectedCategorie ? 'none' : '1px solid #e2e8f0',
                      borderRadius: '10px',
                      fontSize: '14px',
                      fontWeight: '500',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    <Filter size={16} />
                    Toutes les catégories
                  </button>
                  {categories.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategorie(cat)}
                      style={{
                        padding: '10px 20px',
                        background: selectedCategorie === cat 
                          ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' 
                          : '#f8fafc',
                        color: selectedCategorie === cat ? 'white' : '#4a5568',
                        border: selectedCategorie === cat ? 'none' : '1px solid #e2e8f0',
                        borderRadius: '10px',
                        fontSize: '14px',
                        fontWeight: '500',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease'
                      }}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              )}
            </div>

           
            {filteredProduits.length === 0 ? (
              <div style={{
                textAlign: 'center',
                padding: '80px 20px',
                background: 'white',
                borderRadius: '16px',
                boxShadow: '0 8px 30px rgba(0, 0, 0, 0.08)'
              }}>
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
                  <Search size={48} color="#667eea" />
                </div>
                <h3 style={{ 
                  fontSize: '1.8rem', 
                  fontWeight: '600', 
                  color: '#2d3748', 
                  marginBottom: '15px' 
                }}>
                  Aucun produit trouvé
                </h3>
                <p style={{ 
                  color: '#718096',
                  fontSize: '16px',
                  maxWidth: '400px',
                  margin: '0 auto 25px',
                  lineHeight: '1.6'
                }}>
                  {searchTerm || selectedCategorie 
                    ? 'Essayez de modifier vos critères de recherche' 
                    : 'Aucun produit n\'est disponible pour le moment'}
                </p>
                {(searchTerm || selectedCategorie) && (
                  <button
                    onClick={() => {
                      setSearchTerm('');
                      setSelectedCategorie('');
                    }}
                    style={{
                      padding: '12px 24px',
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '16px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 6px 12px rgba(102, 126, 234, 0.3)';
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    Réinitialiser les filtres
                  </button>
                )}
              </div>
            ) : (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                gap: '30px'
              }}>
                {filteredProduits.map(produit => {
                  const prix = parseFloat(produit.prix) || 0;
                  const quantiteStock = parseInt(produit.quantiteStock) || 0;
                  
                  return (
                    <div key={produit.id} style={{
                      background: 'white',
                      borderRadius: '16px',
                      overflow: 'hidden',
                      boxShadow: '0 8px 30px rgba(0, 0, 0, 0.08)',
                      transition: 'all 0.3s ease',
                      display: 'flex',
                      flexDirection: 'column'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-8px)';
                      e.currentTarget.style.boxShadow = '0 20px 40px rgba(0, 0, 0, 0.12)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 8px 30px rgba(0, 0, 0, 0.08)';
                    }}>
                      {/* Image du produit */}
                      <div style={{
                        height: '220px',
                        background: produit.imageUrl 
                          ? `url(${produit.imageUrl}) center/cover no-repeat` 
                          : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        position: 'relative'
                      }}>
                        {/* Badge stock */}
                        {quantiteStock === 0 && (
                          <div style={{
                            position: 'absolute',
                            top: '15px',
                            right: '15px',
                            background: 'linear-gradient(135deg, #ff416c 0%, #ff4b2b 100%)',
                            color: 'white',
                            padding: '6px 15px',
                            borderRadius: '20px',
                            fontSize: '12px',
                            fontWeight: '600',
                            boxShadow: '0 4px 6px rgba(255, 65, 108, 0.3)'
                          }}>
                            Rupture de stock
                          </div>
                        )}
                        {quantiteStock > 0 && quantiteStock <= 10 && (
                          <div style={{
                            position: 'absolute',
                            top: '15px',
                            right: '15px',
                            background: 'linear-gradient(135deg, #f7971e 0%, #ffd200 100%)',
                            color: 'white',
                            padding: '6px 15px',
                            borderRadius: '20px',
                            fontSize: '12px',
                            fontWeight: '600',
                            boxShadow: '0 4px 6px rgba(247, 151, 30, 0.3)'
                          }}>
                            Stock limité
                          </div>
                        )}
                        
                        {/* Badge catégorie */}
                        {produit.categorie && (
                          <div style={{
                            position: 'absolute',
                            top: '15px',
                            left: '15px',
                            background: 'rgba(255, 255, 255, 0.9)',
                            color: '#4a5568',
                            padding: '6px 15px',
                            borderRadius: '20px',
                            fontSize: '12px',
                            fontWeight: '600',
                            backdropFilter: 'blur(4px)'
                          }}>
                            {produit.categorie}
                          </div>
                        )}
                      </div>
                      
                      {/* Contenu du produit */}
                      <div style={{ 
                        padding: '25px', 
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column'
                      }}>
                        <div style={{ 
                          display: 'flex', 
                          justifyContent: 'space-between', 
                          alignItems: 'flex-start', 
                          marginBottom: '12px',
                          flex: 1
                        }}>
                          <div style={{ flex: 1 }}>
                            <h3 style={{ 
                              fontSize: '1.4rem', 
                              fontWeight: '600', 
                              color: '#2d3748',
                              margin: 0,
                              marginBottom: '8px',
                              lineHeight: '1.3'
                            }}>
                              {produit.nom}
                            </h3>
                            <p style={{ 
                              color: '#718096', 
                              fontSize: '14px', 
                              marginBottom: '15px',
                              lineHeight: '1.5',
                              flex: 1
                            }}>
                              {produit.description?.substring(0, 100)}
                              {produit.description && produit.description.length > 100 ? '...' : ''}
                            </p>
                          </div>
                          <div style={{ 
                            fontSize: '1.5rem', 
                            fontWeight: 'bold', 
                            color: '#38a169',
                            textAlign: 'right',
                            flexShrink: 0,
                            marginLeft: '15px'
                          }}>
                            {prix.toFixed(2)} DH
                          </div>
                        </div>
                        
                        <div style={{ 
                          display: 'flex', 
                          justifyContent: 'space-between', 
                          alignItems: 'center',
                          marginBottom: '20px'
                        }}>
                          <div style={{ 
                            color: '#718096', 
                            fontSize: '14px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px'
                          }}>
                            <div style={{
                              width: '10px',
                              height: '10px',
                              borderRadius: '50%',
                              background: quantiteStock > 10 ? '#38a169' : 
                                         quantiteStock > 0 ? '#d69e2e' : '#e53e3e'
                            }} />
                            Stock: <strong style={{ 
                              color: quantiteStock > 10 ? '#38a169' : 
                                     quantiteStock > 0 ? '#d69e2e' : '#e53e3e',
                              fontWeight: '600'
                            }}>
                              {quantiteStock} unité{quantiteStock !== 1 ? 's' : ''}
                            </strong>
                          </div>
                          <div style={{ 
                            display: 'flex', 
                            alignItems: 'center',
                            color: '#f59e0b'
                          }}>
                            <Star size={16} fill="#f59e0b" />
                            <span style={{ 
                              marginLeft: '4px', 
                              fontSize: '14px', 
                              fontWeight: '500'
                            }}>
                              4.5
                            </span>
                          </div>
                        </div>
                        
                        <button
                          onClick={() => handleAddToCart(produit)}
                          disabled={quantiteStock === 0 || !user}
                          style={{
                            width: '100%',
                            padding: '14px',
                            background: quantiteStock === 0 || !user
                              ? 'linear-gradient(135deg, #cbd5e0 0%, #a0aec0 100%)' 
                              : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '10px',
                            fontSize: '16px',
                            fontWeight: '600',
                            cursor: quantiteStock === 0 || !user ? 'not-allowed' : 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '10px',
                            transition: 'all 0.3s ease',
                            opacity: quantiteStock === 0 || !user ? 0.7 : 1,
                            boxShadow: quantiteStock === 0 || !user 
                              ? 'none' 
                              : '0 4px 6px rgba(102, 126, 234, 0.3)'
                          }}
                          onMouseOver={(e) => {
                            if (quantiteStock > 0 && user) {
                              e.currentTarget.style.transform = 'translateY(-2px)';
                              e.currentTarget.style.boxShadow = '0 6px 12px rgba(102, 126, 234, 0.4)';
                            }
                          }}
                          onMouseOut={(e) => {
                            if (quantiteStock > 0 && user) {
                              e.currentTarget.style.transform = 'translateY(0)';
                              e.currentTarget.style.boxShadow = '0 4px 6px rgba(102, 126, 234, 0.3)';
                            }
                          }}
                        >
                          <ShoppingCart size={18} />
                          {quantiteStock === 0 
                            ? 'Rupture de stock' 
                            : !user 
                              ? 'Connectez-vous pour acheter' 
                              : 'Ajouter au panier'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        </LoadingWithFallback>
      </div>
    </div>
  );
};

export default ProduitsPage;