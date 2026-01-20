
import React, { useState, useEffect } from 'react';
import { 
  Search, Filter, Package, CheckCircle, 
  XCircle, Truck, Clock, AlertCircle,
  Download, Eye, RefreshCw, ChevronDown,
  User, MapPin, Calendar, DollarSign,
  TrendingUp, FileText, MoreVertical, BarChart,
  ArrowUp, ArrowDown, ShoppingBag, CreditCard
} from 'lucide-react';
import Navbar from '../../components/Navigation/Navbar';
import api from '../../services/api';
import { getCurrentUser, isAdmin } from '../../services/api';

const GestionCommandes: React.FC = () => {
  const [commandes, setCommandes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatut, setSelectedStatut] = useState('TOUS');
  const [showDetails, setShowDetails] = useState<number | null>(null);
  const [user, setUser] = useState<any>(null);
  const [dropdownOpen, setDropdownOpen] = useState<number | null>(null);
  const [periodFilter, setPeriodFilter] = useState('all'); // all, today, week, month
  const [nomsClients, setNomsClients] = useState<{[key: number]: string}>({});

  // Statistiques
  const [stats, setStats] = useState({
    total: 0,
    enAttente: 0,
    confirmees: 0,
    expediees: 0,
    livrees: 0,
    annulees: 0,
    moyennePanier: 0,
    commandesMois: 0,
    croissance: 0
  });

  useEffect(() => {
    const currentUser = getCurrentUser();
    setUser(currentUser);
    
    if (!isAdmin()) {
      window.location.href = '/dashboard';
      return;
    }
    
    fetchCommandes();
  }, []);

  const fetchCommandes = async () => {
    try {
      setLoading(true);
      const currentUser = getCurrentUser();
      const adminId = currentUser?.id;
      
      console.log('Admin ID pour filtre:', adminId);
      
      const response = await api.get('/commandes', {
        params: {
          adminId: adminId
        }
      });
      
      console.log(`Commandes récupérées pour admin ${adminId}:`, response.data.length);
      setCommandes(response.data);
      
      // Récupérer les noms des clients
      
        const clientIds = [...new Set(response.data.map((c: any) => c.clientId))] as number[];
        fetchNomsClients(clientIds);
      
      calculerStats(response.data);
    } catch (error) {
      console.error('Erreur:', error);
      alert('Erreur lors du chargement des commandes');
    } finally {
      setLoading(false);
    }
  };

  const fetchNomsClients = async (clientIds: number[]) => {
    try {
      const nomsMap: {[key: number]: string} = {};
      
      for (const clientId of clientIds) {
        try {
          const response = await api.get(`/clients/${clientId}/info`);
          if (response.data && response.data.nom) {
            nomsMap[clientId] = response.data.nom;
          }
        } catch (error) {
          console.warn(`Client ${clientId} non trouvé`);
          nomsMap[clientId] = `Client #${clientId}`;
        }
      }
      
      setNomsClients(nomsMap);
    } catch (error) {
      console.error('Erreur récupération noms clients:', error);
    }
  };

  const calculerStats = (data: any[]) => {
    const total = data.length;
    const enAttente = data.filter(c => c.statut === 'EN_ATTENTE').length;
    const confirmees = data.filter(c => c.statut === 'CONFIRMEE').length;
    const expediees = data.filter(c => c.statut === 'EXPEDIEE').length;
    const livrees = data.filter(c => c.statut === 'LIVREE').length;
    const annulees = data.filter(c => c.statut === 'ANNULEE').length;
    const totalMontant = data.reduce((total, c) => total + parseFloat(c.total || 0), 0);
    const moyennePanier = total > 0 ? totalMontant / total : 0;
    
    // Commandes du mois (dernier mois)
    const now = new Date();
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const commandesMois = data.filter(c => new Date(c.dateCommande) >= lastMonth).length;
    
    // Croissance vs mois précédent (simulée)
    const croissance = 12.5; // Simulation
    
    setStats({
      total,
      enAttente,
      confirmees,
      expediees,
      livrees,
      annulees,
      moyennePanier,
      commandesMois,
      croissance
    });
  };

  const updateStatut = async (commandeId: number, nouveauStatut: string) => {
    if (!window.confirm(`Changer le statut en "${nouveauStatut}" ?`)) {
      return;
    }

    try {
      await api.put(`/commandes/${commandeId}/statut?statut=${nouveauStatut}`);
      
      setCommandes(prev => prev.map(c => 
        c.id === commandeId ? { ...c, statut: nouveauStatut } : c
      ));
      
      alert('Statut mis à jour avec succès!');
      fetchCommandes();
    } catch (error) {
      console.error('Erreur:', error);
      alert('Erreur lors de la mise à jour du statut');
    }
  };

  const getStatutColor = (statut: string) => {
    switch(statut) {
      case 'EN_ATTENTE': return { bg: 'rgba(251, 191, 36, 0.1)', text: '#d97706', border: 'rgba(251, 191, 36, 0.3)' };
      case 'CONFIRMEE': return { bg: 'rgba(59, 130, 246, 0.1)', text: '#2563eb', border: 'rgba(59, 130, 246, 0.3)' };
      case 'EXPEDIEE': return { bg: 'rgba(139, 92, 246, 0.1)', text: '#7c3aed', border: 'rgba(139, 92, 246, 0.3)' };
      case 'LIVREE': return { bg: 'rgba(34, 197, 94, 0.1)', text: '#16a34a', border: 'rgba(34, 197, 94, 0.3)' };
      case 'ANNULEE': return { bg: 'rgba(239, 68, 68, 0.1)', text: '#dc2626', border: 'rgba(239, 68, 68, 0.3)' };
      default: return { bg: 'rgba(156, 163, 175, 0.1)', text: '#6b7280', border: 'rgba(156, 163, 175, 0.3)' };
    }
  };

  const getStatutIcon = (statut: string) => {
    switch(statut) {
      case 'EN_ATTENTE': return <Clock size={14} />;
      case 'CONFIRMEE': return <CheckCircle size={14} />;
      case 'EXPEDIEE': return <Truck size={14} />;
      case 'LIVREE': return <Package size={14} />;
      case 'ANNULEE': return <XCircle size={14} />;
      default: return <AlertCircle size={14} />;
    }
  };

  const getStatutOptions = (currentStatut: string) => {
    switch(currentStatut) {
      case 'EN_ATTENTE': return ['CONFIRMEE', 'ANNULEE'];
      case 'CONFIRMEE': return ['EXPEDIEE'];
      case 'EXPEDIEE': return ['LIVREE'];
      case 'LIVREE': return [];
      case 'ANNULEE': return [];
      default: return [];
    }
  };

  const filteredCommandes = commandes.filter(commande => {
    const matchesSearch = 
      commande.id.toString().includes(searchTerm) ||
      commande.clientId.toString().includes(searchTerm) ||
      (nomsClients[commande.clientId] && nomsClients[commande.clientId].toLowerCase().includes(searchTerm.toLowerCase())) ||
      (commande.adresseLivraison && commande.adresseLivraison.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatut = 
      selectedStatut === 'TOUS' || 
      commande.statut === selectedStatut;
    
    return matchesSearch && matchesStatut;
  });

  const exportCommandes = () => {
    const csv = [
      ['ID', 'Client ID', 'Nom Client', 'Date', 'Statut', 'Total', 'Adresse', 'Articles'],
      ...filteredCommandes.map(c => [
        c.id,
        c.clientId,
        nomsClients[c.clientId] || 'Client inconnu',
        new Date(c.dateCommande).toLocaleDateString(),
        c.statut,
        `${c.total} DH`,
        c.adresseLivraison || '',
        c.lignes?.map((l: any) => `${l.nomProduit} (x${l.quantite})`).join('; ') || ''
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `commandes_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  if (!user || !isAdmin()) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}>
        <Navbar />
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: 'calc(100vh - 80px)'
        }}>
          <div style={{
            textAlign: 'center',
            padding: '50px',
            background: 'rgba(255, 255, 255, 0.95)',
            borderRadius: '24px',
            boxShadow: '0 25px 50px rgba(0, 0, 0, 0.2)',
            maxWidth: '500px',
            width: '90%'
          }}>
            <div style={{
              width: '80px',
              height: '80px',
              background: 'linear-gradient(135deg, #ff416c 0%, #ff4b2b 100%)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 25px'
            }}>
              <AlertCircle size={36} color="white" />
            </div>
            <h2 style={{
              fontSize: '28px',
              fontWeight: 'bold',
              color: '#2d3748',
              marginBottom: '15px'
            }}>
              Accès refusé
            </h2>
            <p style={{
              color: '#718096',
              fontSize: '16px',
              lineHeight: '1.6',
              marginBottom: '30px'
            }}>
              Vous devez être administrateur pour accéder à cette page.
            </p>
            <button
              onClick={() => window.location.href = '/dashboard'}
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
              Retour au tableau de bord
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'
    }}>
      <Navbar />
      
      <div style={{
        maxWidth: '1400px',
        margin: '0 auto',
        padding: '30px 20px'
      }}>
        {/* En-tête avec actions */}
        <div style={{ marginBottom: '30px' }}>
          <div style={{
            display: 'flex',
            flexDirection: 'column',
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
                Gestion des Commandes
              </h1>
              <p style={{
                fontSize: '1.2rem',
                color: '#4a5568',
                maxWidth: '600px'
              }}>
                Gérez et suivez toutes les commandes de vos clients
              </p>
            </div>
            
            <div style={{
              display: 'flex',
              gap: '15px',
              flexWrap: 'wrap'
            }}>
              <button
                onClick={exportCommandes}
                style={{
                  padding: '14px 28px',
                  background: 'white',
                  color: '#4a5568',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
                  transition: 'all 0.3s ease'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 6px 12px rgba(0, 0, 0, 0.1)';
                  e.currentTarget.style.background = '#f8fafc';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.05)';
                  e.currentTarget.style.background = 'white';
                }}
              >
                <Download size={20} />
                Exporter CSV
              </button>
              
              <button
                onClick={fetchCommandes}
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
                  boxShadow: '0 10px 20px rgba(102, 126, 234, 0.3)',
                  transition: 'all 0.3s ease'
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
                <RefreshCw size={20} />
                Actualiser
              </button>
            </div>
          </div>

          {/* Barre de recherche */}
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '25px',
            marginBottom: '30px',
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.08)'
          }}>
            <div style={{
              display: 'flex',
              gap: '20px',
              alignItems: 'center',
              flexWrap: 'wrap'
            }}>
              <div style={{ flex: 1, minWidth: '300px' }}>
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
                    placeholder="Rechercher par ID, client, nom, adresse..."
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
              </div>
              
              <div style={{
                display: 'flex',
                gap: '10px',
                flexWrap: 'wrap'
              }}>
                <button
                  onClick={() => setSelectedStatut('TOUS')}
                  style={{
                    padding: '12px 20px',
                    borderRadius: '10px',
                    fontSize: '14px',
                    fontWeight: '500',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    border: 'none',
                    background: selectedStatut === 'TOUS' 
                      ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' 
                      : '#f7fafc',
                    color: selectedStatut === 'TOUS' ? 'white' : '#4a5568',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    boxShadow: selectedStatut === 'TOUS' 
                      ? '0 4px 6px rgba(102, 126, 234, 0.3)' 
                      : 'none'
                  }}
                >
                  Toutes ({stats.total})
                </button>
                <button
                  onClick={() => setSelectedStatut('EN_ATTENTE')}
                  style={{
                    padding: '12px 20px',
                    borderRadius: '10px',
                    fontSize: '14px',
                    fontWeight: '500',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    border: 'none',
                    background: selectedStatut === 'EN_ATTENTE' 
                      ? 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' 
                      : '#fef3c7',
                    color: selectedStatut === 'EN_ATTENTE' ? 'white' : '#92400e',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    boxShadow: selectedStatut === 'EN_ATTENTE' 
                      ? '0 4px 6px rgba(245, 158, 11, 0.3)' 
                      : 'none'
                  }}
                >
                  <Clock size={16} />
                  En attente ({stats.enAttente})
                </button>
                <button
                  onClick={() => setSelectedStatut('CONFIRMEE')}
                  style={{
                    padding: '12px 20px',
                    borderRadius: '10px',
                    fontSize: '14px',
                    fontWeight: '500',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    border: 'none',
                    background: selectedStatut === 'CONFIRMEE' 
                      ? 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)' 
                      : '#dbeafe',
                    color: selectedStatut === 'CONFIRMEE' ? 'white' : '#1e40af',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    boxShadow: selectedStatut === 'CONFIRMEE' 
                      ? '0 4px 6px rgba(59, 130, 246, 0.3)' 
                      : 'none'
                  }}
                >
                  <CheckCircle size={16} />
                  Confirmées ({stats.confirmees})
                </button>
                <button
                  onClick={() => setSelectedStatut('LIVREE')}
                  style={{
                    padding: '12px 20px',
                    borderRadius: '10px',
                    fontSize: '14px',
                    fontWeight: '500',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    border: 'none',
                    background: selectedStatut === 'LIVREE' 
                      ? 'linear-gradient(135deg, #10b981 0%, #047857 100%)' 
                      : '#d1fae5',
                    color: selectedStatut === 'LIVREE' ? 'white' : '#065f46',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    boxShadow: selectedStatut === 'LIVREE' 
                      ? '0 4px 6px rgba(16, 185, 129, 0.3)' 
                      : 'none'
                  }}
                >
                  <Package size={16} />
                  Livrées ({stats.livrees})
                </button>
              </div>
            </div>
          </div>

          {/* Cartes de statistiques */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '25px',
            marginBottom: '40px'
          }}>
            <div style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              borderRadius: '16px',
              padding: '25px',
              color: 'white',
              boxShadow: '0 10px 20px rgba(102, 126, 234, 0.3)',
              position: 'relative',
              overflow: 'hidden',
              cursor: 'pointer',
              border: 'none'
            }}
            onClick={() => setSelectedStatut('TOUS')}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateY(-5px)';
              e.currentTarget.style.boxShadow = '0 15px 30px rgba(102, 126, 234, 0.4)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 10px 20px rgba(102, 126, 234, 0.3)';
            }}>
              <div style={{
                position: 'absolute',
                top: '-50px',
                right: '-50px',
                width: '150px',
                height: '150px',
                background: 'rgba(255, 255, 255, 0.1)',
                borderRadius: '50%'
              }} />
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                position: 'relative',
                zIndex: 1
              }}>
                <div>
                  <p style={{ 
                    fontSize: '0.9rem', 
                    opacity: 0.9,
                    marginBottom: '8px'
                  }}>
                    Commandes Totales
                  </p>
                  <p style={{ 
                    fontSize: '2.5rem', 
                    fontWeight: 'bold',
                    margin: '0'
                  }}>
                    {stats.total}
                  </p>
                </div>
                <div style={{
                  padding: '12px',
                  background: 'rgba(255, 255, 255, 0.2)',
                  borderRadius: '12px'
                }}>
                  <ShoppingBag size={28} />
                </div>
              </div>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginTop: '10px'
              }}>
                <ArrowUp size={16} />
                <span style={{ fontSize: '0.8rem', opacity: 0.9 }}>
                  +{stats.croissance}% ce mois
                </span>
              </div>
            </div>
            
            <div style={{
              background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
              borderRadius: '16px',
              padding: '25px',
              color: 'white',
              boxShadow: '0 10px 20px rgba(245, 158, 11, 0.3)',
              position: 'relative',
              overflow: 'hidden',
              cursor: 'pointer',
              border: 'none'
            }}
            onClick={() => setSelectedStatut('EN_ATTENTE')}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateY(-5px)';
              e.currentTarget.style.boxShadow = '0 15px 30px rgba(245, 158, 11, 0.4)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 10px 20px rgba(245, 158, 11, 0.3)';
            }}>
              <div style={{
                position: 'absolute',
                top: '-50px',
                right: '-50px',
                width: '150px',
                height: '150px',
                background: 'rgba(255, 255, 255, 0.1)',
                borderRadius: '50%'
              }} />
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                position: 'relative',
                zIndex: 1
              }}>
                <div>
                  <p style={{ 
                    fontSize: '0.9rem', 
                    opacity: 0.9,
                    marginBottom: '8px'
                  }}>
                    À traiter
                  </p>
                  <p style={{ 
                    fontSize: '2.5rem', 
                    fontWeight: 'bold',
                    margin: '0',
                    color: '#fff'
                  }}>
                    {stats.enAttente}
                  </p>
                </div>
                <div style={{
                  padding: '12px',
                  background: 'rgba(255, 255, 255, 0.2)',
                  borderRadius: '12px'
                }}>
                  <Clock size={28} />
                </div>
              </div>
              <p style={{ 
                fontSize: '0.8rem', 
                opacity: 0.9,
                marginTop: '10px'
              }}>
                Nécéssitent attention
              </p>
            </div>
            
            <div style={{
              background: 'linear-gradient(135deg, #10b981 0%, #047857 100%)',
              borderRadius: '16px',
              padding: '25px',
              color: 'white',
              boxShadow: '0 10px 20px rgba(16, 185, 129, 0.3)',
              position: 'relative',
              overflow: 'hidden',
              cursor: 'pointer',
              border: 'none'
            }}
            onClick={() => setSelectedStatut('LIVREE')}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateY(-5px)';
              e.currentTarget.style.boxShadow = '0 15px 30px rgba(16, 185, 129, 0.4)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 10px 20px rgba(16, 185, 129, 0.3)';
            }}>
              <div style={{
                position: 'absolute',
                top: '-50px',
                right: '-50px',
                width: '150px',
                height: '150px',
                background: 'rgba(255, 255, 255, 0.1)',
                borderRadius: '50%'
              }} />
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                position: 'relative',
                zIndex: 1
              }}>
                <div>
                  <p style={{ 
                    fontSize: '0.9rem', 
                    opacity: 0.9,
                    marginBottom: '8px'
                  }}>
                    Livrées
                  </p>
                  <p style={{ 
                    fontSize: '2.5rem', 
                    fontWeight: 'bold',
                    margin: '0'
                  }}>
                    {stats.livrees}
                  </p>
                </div>
                <div style={{
                  padding: '12px',
                  background: 'rgba(255, 255, 255, 0.2)',
                  borderRadius: '12px'
                }}>
                  <Package size={28} />
                </div>
              </div>
              <p style={{ 
                fontSize: '0.8rem', 
                opacity: 0.9,
                marginTop: '10px'
              }}>
                Taux: {stats.total > 0 ? ((stats.livrees / stats.total) * 100).toFixed(1) : 0}%
              </p>
            </div>
            
            <div style={{
              background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
              borderRadius: '16px',
              padding: '25px',
              color: 'white',
              boxShadow: '0 10px 20px rgba(239, 68, 68, 0.3)',
              position: 'relative',
              overflow: 'hidden',
              cursor: 'pointer',
              border: 'none'
            }}
            onClick={() => setSelectedStatut('ANNULEE')}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateY(-5px)';
              e.currentTarget.style.boxShadow = '0 15px 30px rgba(239, 68, 68, 0.4)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 10px 20px rgba(239, 68, 68, 0.3)';
            }}>
              <div style={{
                position: 'absolute',
                top: '-50px',
                right: '-50px',
                width: '150px',
                height: '150px',
                background: 'rgba(255, 255, 255, 0.1)',
                borderRadius: '50%'
              }} />
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                position: 'relative',
                zIndex: 1
              }}>
                <div>
                  <p style={{ 
                    fontSize: '0.9rem', 
                    opacity: 0.9,
                    marginBottom: '8px'
                  }}>
                    Annulées
                  </p>
                  <p style={{ 
                    fontSize: '2.5rem', 
                    fontWeight: 'bold',
                    margin: '0'
                  }}>
                    {stats.annulees}
                  </p>
                </div>
                <div style={{
                  padding: '12px',
                  background: 'rgba(255, 255, 255, 0.2)',
                  borderRadius: '12px'
                }}>
                  <XCircle size={28} />
                </div>
              </div>
              <p style={{ 
                fontSize: '0.8rem', 
                opacity: 0.9,
                marginTop: '10px'
              }}>
                Taux: {stats.total > 0 ? ((stats.annulees / stats.total) * 100).toFixed(1) : 0}%
              </p>
            </div>
          </div>
        </div>

        {/* Liste des commandes */}
        {loading ? (
          <div style={{
            textAlign: 'center',
            padding: '80px 20px',
            background: 'white',
            borderRadius: '16px',
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.08)'
          }}>
            <div style={{
              display: 'inline-block',
              width: '60px',
              height: '60px',
              border: '3px solid #e2e8f0',
              borderTopColor: '#667eea',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite'
            }} />
            <p style={{
              marginTop: '20px',
              fontSize: '18px',
              color: '#4a5568',
              fontWeight: '500'
            }}>
              Chargement des commandes...
            </p>
          </div>
        ) : filteredCommandes.length === 0 ? (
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
              <Package size={48} color="#667eea" />
            </div>
            <h3 style={{ 
              fontSize: '1.8rem', 
              fontWeight: '600', 
              color: '#2d3748', 
              marginBottom: '15px' 
            }}>
              Aucune commande trouvée
            </h3>
            <p style={{ 
              color: '#718096',
              fontSize: '16px',
              maxWidth: '400px',
              margin: '0 auto 25px',
              lineHeight: '1.6'
            }}>
              {searchTerm || selectedStatut !== 'TOUS' 
                ? 'Essayez de modifier vos critères de recherche' 
                : 'Aucune commande n\'a été passée pour le moment'}
            </p>
            {(searchTerm || selectedStatut !== 'TOUS') && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedStatut('TOUS');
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
            display: 'flex',
            flexDirection: 'column',
            gap: '20px'
          }}>
            {filteredCommandes.map((commande) => {
              const statutColor = getStatutColor(commande.statut);
              
              return (
                <div key={commande.id} style={{
                  background: 'white',
                  borderRadius: '16px',
                  overflow: 'hidden',
                  boxShadow: '0 8px 30px rgba(0, 0, 0, 0.08)',
                  transition: 'all 0.3s ease',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px)';
                  e.currentTarget.style.boxShadow = '0 12px 40px rgba(0, 0, 0, 0.12)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 8px 30px rgba(0, 0, 0, 0.08)';
                }}
                onClick={() => setShowDetails(showDetails === commande.id ? null : commande.id)}>
                  {/* En-tête de la commande */}
                  <div style={{
                    padding: '25px',
                    borderBottom: '1px solid #e2e8f0',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '15px'
                  }}>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      flexWrap: 'wrap',
                      gap: '15px'
                    }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '15px',
                        flexWrap: 'wrap'
                      }}>
                        <div style={{
                          padding: '8px 16px',
                          borderRadius: '20px',
                          fontSize: '14px',
                          fontWeight: '600',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          background: statutColor.bg,
                          color: statutColor.text,
                          border: `1px solid ${statutColor.border}`
                        }}>
                          {getStatutIcon(commande.statut)}
                          {commande.statut.replace('_', ' ')}
                        </div>
                        
                        <div>
                          <h3 style={{
                            fontSize: '1.5rem',
                            fontWeight: 'bold',
                            color: '#2d3748',
                            marginBottom: '4px'
                          }}>
                            Commande #{commande.id}
                          </h3>
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            flexWrap: 'wrap'
                          }}>
                            <span style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px',
                              fontSize: '14px',
                              color: '#718096',
                              background: '#f8fafc',
                              padding: '4px 10px',
                              borderRadius: '20px',
                              border: '1px solid #e2e8f0'
                            }}>
                              <User size={14} />
                              {nomsClients[commande.clientId] || `Client #${commande.clientId}`}
                            </span>
                            <span style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px',
                              fontSize: '14px',
                              color: '#718096'
                            }}>
                              <Calendar size={14} />
                              {new Date(commande.dateCommande).toLocaleDateString('fr-FR')}
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '20px'
                      }}>
                        <div style={{ textAlign: 'right' }}>
                          <p style={{
                            fontSize: '14px',
                            color: '#718096',
                            marginBottom: '4px'
                          }}>
                            Montant total
                          </p>
                          <p style={{
                            fontSize: '1.8rem',
                            fontWeight: 'bold',
                            color: '#2d3748',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                          }}>
                            <CreditCard size={20} color="#38a169" />
                            {commande.total || '0.00'} DH
                          </p>
                        </div>
                        
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px'
                        }}>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setShowDetails(showDetails === commande.id ? null : commande.id);
                            }}
                            style={{
                              padding: '10px',
                              background: '#f8fafc',
                              border: '1px solid #e2e8f0',
                              borderRadius: '10px',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              transition: 'all 0.3s ease'
                            }}
                            onMouseOver={(e) => {
                              e.currentTarget.style.background = '#667eea';
                              e.currentTarget.style.color = 'white';
                            }}
                            onMouseOut={(e) => {
                              e.currentTarget.style.background = '#f8fafc';
                              e.currentTarget.style.color = 'inherit';
                            }}
                          >
                            <Eye size={20} color={showDetails === commande.id ? '#667eea' : '#718096'} />
                          </button>
                          
                          <div style={{ position: 'relative' }}>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setDropdownOpen(dropdownOpen === commande.id ? null : commande.id);
                              }}
                              style={{
                                padding: '10px',
                                background: '#f8fafc',
                                border: '1px solid #e2e8f0',
                                borderRadius: '10px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                transition: 'all 0.3s ease'
                              }}
                              onMouseOver={(e) => {
                                e.currentTarget.style.background = '#667eea';
                                e.currentTarget.style.color = 'white';
                              }}
                              onMouseOut={(e) => {
                                e.currentTarget.style.background = '#f8fafc';
                                e.currentTarget.style.color = 'inherit';
                              }}
                            >
                              <MoreVertical size={20} color="#718096" />
                            </button>
                            
                            {dropdownOpen === commande.id && (
                              <div style={{
                                position: 'absolute',
                                right: 0,
                                top: '100%',
                                marginTop: '10px',
                                background: 'white',
                                borderRadius: '12px',
                                boxShadow: '0 10px 25px rgba(0, 0, 0, 0.15)',
                                minWidth: '200px',
                                zIndex: 100,
                                overflow: 'hidden',
                                border: '1px solid #e2e8f0'
                              }}>
                                <div style={{ padding: '8px' }}>
                                  <p style={{
                                    fontSize: '12px',
                                    color: '#a0aec0',
                                    padding: '8px 12px',
                                    marginBottom: '4px',
                                    borderBottom: '1px solid #f7fafc'
                                  }}>
                                    Changer le statut
                                  </p>
                                  {getStatutOptions(commande.statut).map((option) => (
                                    <button
                                      key={option}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        updateStatut(commande.id, option);
                                        setDropdownOpen(null);
                                      }}
                                      style={{
                                        width: '100%',
                                        padding: '12px 16px',
                                        textAlign: 'left',
                                        background: 'transparent',
                                        border: 'none',
                                        fontSize: '14px',
                                        color: '#4a5568',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s ease'
                                      }}
                                      onMouseOver={(e) => e.currentTarget.style.background = '#f8fafc'}
                                      onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                                    >
                                      Passer à "{option}"
                                    </button>
                                  ))}
                                  {/* Seulement EN_ATTENTE peut être annulé */}
                                  {commande.statut === 'EN_ATTENTE' && (
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        updateStatut(commande.id, 'ANNULEE');
                                        setDropdownOpen(null);
                                      }}
                                      style={{
                                        width: '100%',
                                        padding: '12px 16px',
                                        textAlign: 'left',
                                        background: 'transparent',
                                        border: 'none',
                                        fontSize: '14px',
                                        color: '#e53e3e',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s ease',
                                        borderTop: '1px solid #f7fafc'
                                      }}
                                      onMouseOver={(e) => e.currentTarget.style.background = '#fff5f5'}
                                      onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                                    >
                                      Annuler la commande
                                    </button>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {commande.adresseLivraison && (
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        fontSize: '14px',
                        color: '#718096'
                      }}>
                        <MapPin size={14} />
                        <span>{commande.adresseLivraison}</span>
                      </div>
                    )}
                  </div>

                  {/* Détails de la commande */}
                  {showDetails === commande.id && (
                    <div style={{
                      padding: '30px',
                      background: 'linear-gradient(135deg, #f8fafc 0%, #edf2f7 100%)',
                      borderTop: '1px solid #e2e8f0'
                    }}>
                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 2fr'
                      }}>
                        {/* Informations client */}
                        <div>
                          <div style={{
                            background: 'white',
                            borderRadius: '12px',
                            padding: '25px',
                            height: '100%',
                            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)'
                          }}>
                            <h4 style={{
                              fontSize: '18px',
                              fontWeight: '600',
                              color: '#2d3748',
                              marginBottom: '20px',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '10px'
                            }}>
                              <User size={18} />
                              Informations client
                            </h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                              <div>
                                <p style={{
                                  fontSize: '13px',
                                  color: '#a0aec0',
                                  marginBottom: '5px',
                                  fontWeight: '500'
                                }}>
                                  Client
                                </p>
                                <p style={{
                                  fontSize: '16px',
                                  fontWeight: '600',
                                  color: '#2d3748'
                                }}>
                                  {nomsClients[commande.clientId]}
                                </p>
                              </div>
                              <div>
                                <p style={{
                                  fontSize: '13px',
                                  color: '#a0aec0',
                                  marginBottom: '5px',
                                  fontWeight: '500'
                                }}>
                                  Adresse de livraison
                                </p>
                                <p style={{
                                  fontSize: '16px',
                                  fontWeight: '500',
                                  color: '#4a5568',
                                  lineHeight: '1.5'
                                }}>
                                  {commande.adresseLivraison || 'Non spécifiée'}
                                </p>
                              </div>
                              <div>
                                <p style={{
                                  fontSize: '13px',
                                  color: '#a0aec0',
                                  marginBottom: '5px',
                                  fontWeight: '500'
                                }}>
                                  Date de commande
                                </p>
                                <p style={{
                                  fontSize: '16px',
                                  fontWeight: '500',
                                  color: '#4a5568'
                                }}>
                                  {new Date(commande.dateCommande).toLocaleString('fr-FR')}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Articles commandés */}
                        <div>
                          <div style={{
                            background: 'white',
                            borderRadius: '12px',
                            padding: '25px',
                            height: '100%',
                            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)'
                          }}>
                            <h4 style={{
                              fontSize: '18px',
                              fontWeight: '600',
                              color: '#2d3748',
                              marginBottom: '20px',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '10px'
                            }}>
                              <Package size={18} />
                              Articles commandés ({commande.lignes?.length || 0})
                            </h4>
                            
                            {commande.lignes && commande.lignes.length > 0 ? (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                {commande.lignes.map((ligne: any, index: number) => (
                                  <div key={index} style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    padding: '15px',
                                    background: '#f8fafc',
                                    borderRadius: '10px',
                                    border: '1px solid #e2e8f0',
                                    transition: 'all 0.3s ease'
                                  }}
                                  onMouseOver={(e) => e.currentTarget.style.background = '#edf2f7'}
                                  onMouseOut={(e) => e.currentTarget.style.background = '#f8fafc'}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                      <div style={{
                                        width: '50px',
                                        height: '50px',
                                        background: 'linear-gradient(135deg, #667eea20 0%, #764ba220 100%)',
                                        borderRadius: '8px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                      }}>
                                        <Package size={20} color="#667eea" />
                                      </div>
                                      <div>
                                        <p style={{
                                          fontWeight: '600',
                                          color: '#2d3748',
                                          marginBottom: '4px'
                                        }}>
                                          {ligne.nomProduit || `Produit #${ligne.produitId}`}
                                        </p>
                                        <p style={{
                                          fontSize: '14px',
                                          color: '#718096'
                                        }}>
                                          Référence: {ligne.produitId}
                                        </p>
                                      </div>
                                    </div>
                                    
                                    <div style={{ textAlign: 'right' }}>
                                      <p style={{
                                        fontSize: '14px',
                                        color: '#718096',
                                        marginBottom: '4px'
                                      }}>
                                        {ligne.quantite} × {ligne.prixUnitaire} DH
                                      </p>
                                      <p style={{
                                        fontSize: '18px',
                                        fontWeight: 'bold',
                                        color: '#2d3748'
                                      }}>
                                        {ligne.sousTotal} DH
                                      </p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p style={{
                                color: '#a0aec0',
                                fontStyle: 'italic',
                                textAlign: 'center',
                                padding: '20px'
                              }}>
                                Aucun article disponible
                              </p>
                            )}
                            
                            {/* Récapitulatif */}
                            <div style={{
                              marginTop: '30px',
                              paddingTop: '20px',
                              borderTop: '1px solid #e2e8f0'
                            }}>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                <div style={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center'
                                }}>
                                  <span style={{ color: '#718096' }}>Sous-total</span>
                                  <span style={{ fontWeight: '600', color: '#2d3748' }}>
                                    {commande.total} DH
                                  </span>
                                </div>
                                <div style={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center'
                                }}>
                                  <span style={{ color: '#718096' }}>Livraison</span>
                                  <span style={{ fontWeight: '600', color: '#38a169' }}>Gratuite</span>
                                </div>
                                <div style={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center'
                                }}>
                                  <span style={{ color: '#718096' }}>TVA (20%)</span>
                                  <span style={{ fontWeight: '600', color: '#2d3748' }}>
                                    {(parseFloat(commande.total || 0) * 0.2).toFixed(2)} DH
                                  </span>
                                </div>
                                <div style={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  paddingTop: '15px',
                                  borderTop: '1px solid #e2e8f0',
                                  marginTop: '5px'
                                }}>
                                  <span style={{
                                    fontSize: '20px',
                                    fontWeight: 'bold',
                                    color: '#2d3748'
                                  }}>
                                    Total TTC
                                  </span>
                                  <span style={{
                                    fontSize: '24px',
                                    fontWeight: 'bold',
                                    color: '#2d3748'
                                  }}>
                                    {(parseFloat(commande.total || 0) * 1.2).toFixed(2)} DH
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                          
                          {/* Timeline du statut */}
                          <div style={{ marginTop: '25px' }}>
                            <h4 style={{
                              fontSize: '18px',
                              fontWeight: '600',
                              color: '#2d3748',
                              marginBottom: '20px'
                            }}>
                              Suivi de la commande
                            </h4>
                            <div style={{
                              position: 'relative',
                              height: '60px',
                              display: 'flex',
                              alignItems: 'center'
                            }}>
                              <div style={{
                                position: 'absolute',
                                left: '0',
                                top: '50%',
                                width: '100%',
                                height: '4px',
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
                                height: '4px',
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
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
                                      width: '20px',
                                      height: '20px',
                                      borderRadius: '50%',
                                      background: isCompleted 
                                        ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' 
                                        : '#e2e8f0',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      marginBottom: '8px',
                                      boxShadow: isCompleted 
                                        ? '0 4px 6px rgba(102, 126, 234, 0.3)' 
                                        : 'none'
                                    }}>
                                      {isCompleted && (
                                        <CheckCircle size={12} color="white" />
                                      )}
                                    </div>
                                    <span style={{
                                      fontSize: '12px',
                                      fontWeight: '500',
                                      color: isCompleted ? '#4a5568' : '#a0aec0',
                                      textAlign: 'center'
                                    }}>
                                      {step.replace('_', ' ')}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        
      </div>

      {/* Styles CSS pour les animations */}
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          
          @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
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
          
          /* Barre de défilement stylisée */
          ::-webkit-scrollbar {
            width: 8px;
            height: 8px;
          }
          
          ::-webkit-scrollbar-track {
            background: #f1f1f1;
            border-radius: 4px;
          }
          
          ::-webkit-scrollbar-thumb {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            border-radius: 4px;
          }
          
          ::-webkit-scrollbar-thumb:hover {
            background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
          }
        `}
      </style>
    </div>
  );
};

export default GestionCommandes;