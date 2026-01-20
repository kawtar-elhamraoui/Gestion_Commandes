
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Package, Plus, Edit, Trash2, 
  BarChart, Users, ShoppingBag, 
  ShoppingCart, FileText, 
  ArrowRight, LogOut, Clock, CheckCircle, Truck,
  RefreshCw, AlertCircle, Check,XCircle
} from 'lucide-react';
import Navbar from '../../components/Navigation/Navbar';
import { getCurrentUser, logout } from '../../services/api';
import api from '../../services/api';
import LoadingWithFallback from '../../components/LoadingWithFallback/LoadingWithFallback';
import useApiError from '../../components/hooks/useApiError';
import ToastNotification from '../../components/ToastNotification/ToastNotification';

const AdminDashboard: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [produits, setProduits] = useState<any[]>([]);
  const [commandes, setCommandes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProduit, setEditingProduit] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error' | 'info' | 'warning'} | null>(null);
  
  const [stats, setStats] = useState({
    totalProduits: 0,
    produitsEnStock: 0,
    produitsRupture: 0,
    totalCommandes: 0,
    commandesEnAttente: 0,
    commandesLivrees: 0,
    chiffreAffaires: 0
  });
  
  const { error: apiError, handleApiError, clearError } = useApiError();
  const navigate = useNavigate();

  // Formulaire
  const [formData, setFormData] = useState({
    nom: '',
    description: '',
    prix: '',
    quantiteStock: '',
    categorie: '',
    imageUrl: ''
  });

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      navigate('/login');
    } else {
      const userRoles = currentUser.roles || [];
      if (!userRoles.includes('ROLE_ADMIN')) {
        navigate('/dashboard');
      } else {
        setUser(currentUser);
      }
    }
  }, [navigate]);

  useEffect(() => {
    if (user && user.id) {
      fetchAllData();
    }
  }, [user]);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      clearError();
      
      // Récupérer SEULEMENT les produits de CET admin
      const produitsResponse = await api.get(`/produits/admin/${user.id}`);
      setProduits(produitsResponse.data);
      
      // Récupérer SEULEMENT les commandes de CET admin
      const commandesResponse = await api.get('/commandes', {
        params: {
          adminId: user.id
        }
      });
      
      setCommandes(commandesResponse.data);
      
      // Calculer les statistiques SEULEMENT sur les données de cet admin
      const totalProduits = produitsResponse.data.length;
      const produitsEnStock = produitsResponse.data.filter((p: any) => p.quantiteStock > 0).length;
      const produitsRupture = produitsResponse.data.filter((p: any) => p.quantiteStock === 0).length;
      
      const totalCommandes = commandesResponse.data.length;
      const commandesEnAttente = commandesResponse.data.filter((c: any) => c.statut === 'EN_ATTENTE').length;
      const commandesLivrees = commandesResponse.data.filter((c: any) => c.statut === 'LIVREE').length;
      const chiffreAffaires = commandesResponse.data
        .filter((c: any) => c.statut === 'LIVREE')
        .reduce((total: number, c: any) => total + parseFloat(c.total || 0), 0);
      
      setStats({
        totalProduits,
        produitsEnStock,
        produitsRupture,
        totalCommandes,
        commandesEnAttente,
        commandesLivrees,
        chiffreAffaires
      });
      
    } catch (error: any) {
      console.error('Erreur:', error);
      handleApiError(error, 'service-admin');
      setToast({
        message: 'Erreur lors du chargement des données',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      setToast({
        message: 'Vous devez être connecté',
        type: 'warning'
      });
      return;
    }

    const produitData = {
      nom: formData.nom,
      description: formData.description,
      prix: parseFloat(formData.prix),
      quantiteStock: parseInt(formData.quantiteStock),
      categorie: formData.categorie,
      imageUrl: formData.imageUrl,
      adminId: user.id
    };

    try {
      if (editingProduit) {
        await api.put(`/produits/${editingProduit.id}`, {
          ...produitData,
          adminId: user.id
        });
        setToast({
          message: 'Produit mis à jour avec succès!',
          type: 'success'
        });
      } else {
        await api.post('/produits', produitData);
        setToast({
          message: 'Produit créé avec succès!',
          type: 'success'
        });
      }
      
      setShowAddModal(false);
      setEditingProduit(null);
      setFormData({
        nom: '',
        description: '',
        prix: '',
        quantiteStock: '',
        categorie: '',
        imageUrl: ''
      });
      
      fetchAllData();
    } catch (error: any) {
      console.error('Erreur:', error);
      const errorMsg = error.response?.data?.message || 'Erreur lors de la sauvegarde';
      setToast({
        message: errorMsg,
        type: 'error'
      });
    }
  };

  const handleEdit = (produit: any) => {
    setEditingProduit(produit);
    setFormData({
      nom: produit.nom,
      description: produit.description || '',
      prix: produit.prix.toString(),
      quantiteStock: produit.quantiteStock.toString(),
      categorie: produit.categorie || '',
      imageUrl: produit.imageUrl || ''
    });
    setShowAddModal(true);
  };

  const handleDeleteProduit = async (id: number) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce produit?')) {
      return;
    }

    try {
      await api.delete(`/produits/${id}?adminId=${user.id}`);
      setToast({
        message: 'Produit supprimé avec succès',
        type: 'success'
      });
      fetchAllData();
    } catch (error) {
      console.error('Erreur:', error);
      setToast({
        message: 'Erreur lors de la suppression',
        type: 'error'
      });
    }
  };

  const updateStatutCommande = async (commandeId: number, nouveauStatut: string) => {
    if (!window.confirm(`Changer le statut en "${nouveauStatut}" ?`)) {
      return;
    }

    try {
      await api.put(`/commandes/${commandeId}/statut?statut=${nouveauStatut}`);
      setToast({
        message: 'Statut mis à jour avec succès!',
        type: 'success'
      });
      fetchAllData();
    } catch (error) {
      console.error('Erreur:', error);
      setToast({
        message: 'Erreur lors de la mise à jour du statut',
        type: 'error'
      });
    }
  };

  const getStatutColor = (statut: string) => {
    switch(statut) {
      case 'EN_ATTENTE': return 'bg-yellow-100 text-yellow-800';
      case 'CONFIRMEE': return 'bg-blue-100 text-blue-800';
      case 'EXPEDIEE': return 'bg-purple-100 text-purple-800';
      case 'LIVREE': return 'bg-green-100 text-green-800';
      case 'ANNULEE': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatutIcon = (statut: string) => {
    switch(statut) {
      case 'EN_ATTENTE': return <Clock size={16} />;
      case 'CONFIRMEE': return <CheckCircle size={16} />;
      case 'EXPEDIEE': return <Truck size={16} />;
      case 'LIVREE': return <Package size={16} />;
      case 'ANNULEE': return <Trash2 size={16} />;
      default: return <Clock size={16} />;
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) {
    return (
      <div style={{ 
        textAlign: 'center', 
        padding: '50px',
        minHeight: '100vh',
        background: '#f8fafc',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <LoadingWithFallback
          isLoading={true}
          error={null}
          serviceName="Admin Dashboard"
          onRetry={() => navigate('/login')} children={undefined}        />
      </div>
    );
  }

  // Fonction pour rendre les statistiques
  const renderStats = () => (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '20px',
      marginBottom: '40px'
    }}>
      {/* Statistique 1 : Produits */}
      <div style={{
        background: 'white',
        borderRadius: '16px',
        padding: '25px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        borderLeft: '4px solid #3b82f6',
        transition: 'all 0.3s ease'
      }}
      onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
      onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <div style={{
            width: '50px',
            height: '50px',
            background: '#3b82f6',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Package size={24} color="white" />
          </div>
          <div>
            <div style={{ color: '#64748b', fontSize: '14px' }}>Mes produits</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#333' }}>
              {stats.totalProduits}
            </div>
            <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
              {stats.produitsEnStock} en stock
            </div>
          </div>
        </div>
      </div>

      {/* Statistique 2 : Commandes */}
      <div style={{
        background: 'white',
        borderRadius: '16px',
        padding: '25px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        borderLeft: '4px solid #10b981',
        transition: 'all 0.3s ease'
      }}
      onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
      onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <div style={{
            width: '50px',
            height: '50px',
            background: '#10b981',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <ShoppingCart size={24} color="white" />
          </div>
          <div>
            <div style={{ color: '#64748b', fontSize: '14px' }}>Commandes total</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#333' }}>
              {stats.totalCommandes}
            </div>
          </div>
        </div>
      </div>

      {/* Statistique 3 : Chiffre d'affaires */}
      <div style={{
        background: 'white',
        borderRadius: '16px',
        padding: '25px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        borderLeft: '4px solid #f59e0b',
        transition: 'all 0.3s ease'
      }}
      onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
      onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <div style={{
            width: '50px',
            height: '50px',
            background: '#f59e0b',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <BarChart size={24} color="white" />
          </div>
          <div>
            <div style={{ color: '#64748b', fontSize: '14px' }}>Chiffre d'affaires</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#333' }}>
              {stats.chiffreAffaires.toFixed(2)} DH
            </div>
          </div>
        </div>
      </div>

      {/* Statistique 4 : Commandes en attente */}
      <div style={{
        background: 'white',
        borderRadius: '16px',
        padding: '25px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        borderLeft: '4px solid #ef4444',
        transition: 'all 0.3s ease'
      }}
      onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
      onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <div style={{
            width: '50px',
            height: '50px',
            background: '#ef4444',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Clock size={24} color="white" />
          </div>
          <div>
            <div style={{ color: '#64748b', fontSize: '14px' }}>À traiter</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#333' }}>
              {stats.commandesEnAttente}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Fonction pour rendre les produits
  const renderProduits = () => (
    <div style={{
      background: 'white',
      borderRadius: '16px',
      padding: '30px',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      marginBottom: '40px'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '600', color: '#333' }}>
          <Package size={24} style={{ marginRight: '10px', verticalAlign: 'middle' }} />
          Mes produits ({produits.length})
        </h2>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={fetchAllData}
            style={{
              padding: '10px 20px',
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '500',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <RefreshCw size={16} />
            Actualiser
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            style={{
              padding: '10px 20px',
              background: '#059669',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: '500',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <Plus size={18} />
            Ajouter un produit
          </button>
        </div>
      </div>
      
      {produits.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <Package size={48} style={{ color: '#cbd5e1', marginBottom: '20px' }} />
          <h3 style={{ fontSize: '1.5rem', color: '#64748b', marginBottom: '10px' }}>
            Aucun produit trouvé
          </h3>
          <p style={{ color: '#94a3b8' }}>
            Ajoutez votre premier produit pour commencer
          </p>
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
                <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#64748b' }}>ID</th>
                <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#64748b' }}>Nom</th>
                <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#64748b' }}>Prix (DH)</th>
                <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#64748b' }}>Stock</th>
                <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#64748b' }}>Catégorie</th>
                <th style={{padding: '12px', textAlign: 'left', fontWeight: '600', color: '#64748b' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {produits.map((produit) => (
                <tr key={produit.id} style={{ borderBottom: '1px solid #e2e8f0', transition: 'background 0.3s' }}
                    onMouseEnter={(e) => e.currentTarget.style.background = '#f8fafc'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '12px' }}>{produit.id}</td>
                  <td style={{ padding: '12px' }}>
                    <div style={{ fontWeight: '500' }}>{produit.nom}</div>
                    <div style={{ fontSize: '14px', color: '#64748b', marginTop: '4px' }}>
                      {produit.description?.substring(0, 50)}...
                    </div>
                  </td>
                  <td style={{ padding: '12px', fontWeight: '600' }}>{produit.prix} DH</td>
                  <td style={{ padding: '12px' }}>
                    <span style={{
                      padding: '6px 12px',
                      borderRadius: '20px',
                      fontSize: '14px',
                      fontWeight: '500',
                      background: produit.quantiteStock > 10 ? '#d1fae5' : 
                                 produit.quantiteStock > 0 ? '#fef3c7' : '#fee2e2',
                      color: produit.quantiteStock > 10 ? '#065f46' : 
                             produit.quantiteStock > 0 ? '#92400e' : '#dc2626'
                    }}>
                      {produit.quantiteStock} unités
                    </span>
                  </td>
                  <td style={{ padding: '12px' }}>
                    {produit.categorie || '-'}
                  </td>
                  <td style={{ padding: '12px' }}>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => handleEdit(produit)}
                        style={{
                          padding: '6px 12px',
                          background: '#3b82f6',
                          color: 'white',
                          border: 'none',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '5px'
                        }}
                      >
                        <Edit size={14} />
                        Modifier
                      </button>
                      <button
                        onClick={() => handleDeleteProduit(produit.id)}
                        style={{
                          padding: '6px 12px',
                          background: '#ef4444',
                          color: 'white',
                          border: 'none',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '5px'
                        }}
                      >
                        <Trash2 size={14} />
                        Supprimer
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  // Fonction pour rendre les commandes
  const renderCommandes = () => (
    <div style={{
      background: 'white',
      borderRadius: '16px',
      padding: '30px',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      marginBottom: '40px'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '600', color: '#333' }}>
          <ShoppingCart size={24} style={{ marginRight: '10px', verticalAlign: 'middle' }} />
          Commandes récentes ({commandes.length})
        </h2>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={fetchAllData}
            style={{
              padding: '10px 20px',
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '500',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <RefreshCw size={16} />
            Actualiser
          </button>
          <button
            onClick={() => navigate('/admin/commandes')}
            style={{
              padding: '10px 20px',
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: '500',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            Voir toutes
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
      
      {commandes.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <ShoppingCart size={48} style={{ color: '#cbd5e1', marginBottom: '20px' }} />
          <h3 style={{ fontSize: '1.5rem', color: '#64748b', marginBottom: '10px' }}>
            Aucune commande trouvée
          </h3>
          <p style={{ color: '#94a3b8' }}>
            Aucune commande n'a été passée pour le moment
          </p>
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
                <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#64748b' }}>ID</th>
                <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#64748b' }}>Client ID</th>
                <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#64748b' }}>Date</th>
                <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#64748b' }}>Statut</th>
                <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#64748b' }}>Total (DH)</th>
                <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#64748b' }}>Articles</th>
                <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#64748b' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {commandes.slice(0, 10).map((commande) => (
                <tr key={commande.id} style={{ borderBottom: '1px solid #e2e8f0', transition: 'background 0.3s' }}
                    onMouseEnter={(e) => e.currentTarget.style.background = '#f8fafc'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '12px', fontWeight: '600' }}>#{commande.id}</td>
                  <td style={{ padding: '12px' }}>{commande.clientId}</td>
                  <td style={{ padding: '12px', fontSize: '14px', color: '#64748b' }}>
                    {new Date(commande.dateCommande).toLocaleDateString()}
                  </td>
                  <td style={{ padding: '12px' }}>
                    <span style={{
                      padding: '6px 12px',
                      borderRadius: '20px',
                      fontSize: '14px',
                      fontWeight: '500',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px'
                    }} className={getStatutColor(commande.statut)}>
                      {getStatutIcon(commande.statut)}
                      {commande.statut}
                    </span>
                  </td>
                  <td style={{ padding: '12px', fontWeight: '600' }}>{commande.total} DH</td>
                  <td style={{ padding: '12px', fontSize: '14px', color: '#64748b' }}>
                    {commande.lignes?.length || 0} article(s)
                  </td>
                  <td style={{ padding: '12px' }}>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => updateStatutCommande(commande.id, 'CONFIRMEE')}
                        disabled={commande.statut !== 'EN_ATTENTE'}
                        style={{
                          padding: '6px 12px',
                          background: commande.statut !== 'EN_ATTENTE' ? '#cbd5e1' : '#10b981',
                          color: 'white',
                          border: 'none',
                          borderRadius: '6px',
                          cursor: commande.statut !== 'EN_ATTENTE' ? 'not-allowed' : 'pointer',
                          fontSize: '14px'
                        }}
                      >
                        Confirmer
                      </button>
                      <button
                          onClick={() => updateStatutCommande(commande.id, 'ANNULEE')}
                          disabled={commande.statut === 'ANNULEE' || commande.statut === 'LIVREE'}
                          style={{
                            padding: '6px 12px',
                            background: commande.statut === 'ANNULEE' || commande.statut === 'LIVREE' 
                              ? '#cbd5e1' : '#ef4444',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: commande.statut === 'ANNULEE' || commande.statut === 'LIVREE' 
                              ? 'not-allowed' : 'pointer',
                            fontSize: '14px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px'
                          }}
                        >
                          <XCircle size={14} />
                          Annuler
                        </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      
      {commandes.length > 10 && (
        <div style={{ textAlign: 'center', marginTop: '20px', paddingTop: '20px', borderTop: '1px solid #e2e8f0' }}>
          <button
            onClick={() => navigate('/admin/commandes')}
            style={{
              padding: '10px 20px',
              background: 'transparent',
              color: '#3b82f6',
              border: '2px solid #3b82f6',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: '500',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            Voir les {commandes.length - 10} commandes supplémentaires
            <ArrowRight size={16} />
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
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
      
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '40px 20px' }}>
        {/* En-tête Admin */}
        <div style={{
          background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
          borderRadius: '16px',
          padding: '40px',
          color: 'white',
          marginBottom: '40px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
            <div>
              <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '10px' }}>
                Tableau de bord Administrateur
              </h1>
              <p style={{ fontSize: '1.1rem', opacity: 0.9 }}>
                Bienvenue, {user.nom} 
              </p>
            </div>
            
            {/* Tabs */}
            <div style={{
              display: 'flex',
              background: 'rgba(255, 255, 255, 0.1)',
              borderRadius: '12px',
              padding: '4px',
              gap: '4px'
            }}>
              <button
                onClick={() => setActiveTab('dashboard')}
                style={{
                  padding: '10px 20px',
                  background: activeTab === 'dashboard' ? 'white' : 'transparent',
                  color: activeTab === 'dashboard' ? '#059669' : 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <BarChart size={18} />
                Dashboard
              </button>
              <button
                onClick={() => setActiveTab('produits')}
                style={{
                  padding: '10px 20px',
                  background: activeTab === 'produits' ? 'white' : 'transparent',
                  color: activeTab === 'produits' ? '#059669' : 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <Package size={18} />
                Produits
              </button>
              <button
                onClick={() => setActiveTab('commandes')}
                style={{
                  padding: '10px 20px',
                  background: activeTab === 'commandes' ? 'white' : 'transparent',
                  color: activeTab === 'commandes' ? '#059669' : 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <ShoppingCart size={18} />
                Commandes
              </button>
            </div>
          </div>
        </div>

        {/* Utiliser LoadingWithFallback pour gérer les états de chargement et erreurs */}
        <LoadingWithFallback
          isLoading={loading}
          error={apiError}
          serviceName="Tableau Admin"
          onRetry={fetchAllData}
          timeout={10000}
        >
          <>
            {/* Dashboard (Vue d'ensemble) */}
            {activeTab === 'dashboard' && (
              <>
                {renderStats()}
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px', marginBottom: '40px' }}>
                  {/* Produits */}
                  <div>
                    {renderProduits()}
                  </div>
                  
                  {/* Commandes */}
                  <div>
                    {renderCommandes()}
                  </div>
                </div>
              </>
            )}
            
            {/* Produits (Vue détaillée) */}
            {activeTab === 'produits' && (
              <>
                {renderStats()}
                {renderProduits()}
              </>
            )}
            
            {/* Commandes (Vue détaillée) */}
            {activeTab === 'commandes' && (
              <>
                {renderStats()}
                {renderCommandes()}
              </>
            )}
          </>
        </LoadingWithFallback>
      </div>

      {/* Modal Ajouter/Modifier Produit */}
      {showAddModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '40px',
            width: '90%',
            maxWidth: '500px',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '1.8rem', color: '#333', marginBottom: 0 }}>
                {editingProduit ? 'Modifier le produit' : 'Ajouter un produit'}
              </h2>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setEditingProduit(null);
                  setFormData({
                    nom: '',
                    description: '',
                    prix: '',
                    quantiteStock: '',
                    categorie: '',
                    imageUrl: ''
                  });
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#64748b',
                  cursor: 'pointer',
                  fontSize: '24px',
                  padding: '0',
                  width: '30px',
                  height: '30px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                ×
              </button>
            </div>
            
            <p style={{ color: '#666', marginBottom: '20px', fontSize: '14px' }}>
              Créé pour l'admin: <strong>{user.nom}</strong> (ID: {user.id})
            </p>
            
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: '#555', fontWeight: '500' }}>
                  Nom du produit *
                </label>
                <input
                  type="text"
                  name="nom"
                  value={formData.nom}
                  onChange={handleInputChange}
                  required
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '2px solid #e2e8f0',
                    borderRadius: '8px',
                    fontSize: '16px'
                  }}
                  placeholder="iPhone 15"
                />
              </div>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: '#555', fontWeight: '500' }}>
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={3}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '2px solid #e2e8f0',
                    borderRadius: '8px',
                    fontSize: '16px',
                    resize: 'vertical'
                  }}
                  placeholder="Dernière génération..."
                />
              </div>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: '#555', fontWeight: '500' }}>
                  Prix (DH) *
                </label>
                <input
                  type="number"
                  name="prix"
                  value={formData.prix}
                  onChange={handleInputChange}
                  required
                  min="0"
                  step="0.01"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '2px solid #e2e8f0',
                    borderRadius: '8px',
                    fontSize: '16px'
                  }}
                  placeholder="15000"
                />
              </div>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: '#555', fontWeight: '500' }}>
                  Quantité en stock *
                </label>
                <input
                  type="number"
                  name="quantiteStock"
                  value={formData.quantiteStock}
                  onChange={handleInputChange}
                  required
                  min="0"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '2px solid #e2e8f0',
                    borderRadius: '8px',
                    fontSize: '16px'
                  }}
                  placeholder="50"
                />
              </div>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: '#555', fontWeight: '500' }}>
                  Catégorie
                </label>
                <input
                  type="text"
                  name="categorie"
                  value={formData.categorie}
                  onChange={handleInputChange}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '2px solid #e2e8f0',
                    borderRadius: '8px',
                    fontSize: '16px'
                  }}
                  placeholder="Téléphonie"
                />
              </div>

              <div style={{ marginBottom: '30px' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: '#555', fontWeight: '500' }}>
                  URL de l'image
                </label>
                <input
                  type="url"
                  name="imageUrl"
                  value={formData.imageUrl}
                  onChange={handleInputChange}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '2px solid #e2e8f0',
                    borderRadius: '8px',
                    fontSize: '16px'
                  }}
                  placeholder="https://example.com/image.jpg"
                />
                <small style={{ display: 'block', marginTop: '5px', color: '#666' }}>
                  Laisser vide pour utiliser une image par défaut
                </small>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="submit"
                  style={{
                    flex: 1,
                    padding: '14px',
                    background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '16px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '10px'
                  }}
                >
                  {editingProduit ? (
                    <>
                      <Check size={18} />
                      Mettre à jour
                    </>
                  ) : (
                    <>
                      <Plus size={18} />
                      Enregistrer
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    setEditingProduit(null);
                    setFormData({
                      nom: '',
                      description: '',
                      prix: '',
                      quantiteStock: '',
                      categorie: '',
                      imageUrl: ''
                    });
                  }}
                  style={{
                    padding: '14px 24px',
                    background: '#e2e8f0',
                    color: '#64748b',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '16px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Styles CSS */}
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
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
          
          .bg-yellow-100 { background-color: #fef3c7; }
          .text-yellow-800 { color: #92400e; }
          .bg-blue-100 { background-color: #dbeafe; }
          .text-blue-800 { color: #1e40af; }
          .bg-purple-100 { background-color: #ede9fe; }
          .text-purple-800 { color: #5b21b6; }
          .bg-green-100 { background-color: #d1fae5; }
          .text-green-800 { color: #065f46; }
          .bg-red-100 { background-color: #fee2e2; }
          .text-red-800 { color: #991b1b; }
          .bg-gray-100 { background-color: #f1f5f9; }
          .text-gray-800 { color: #475569; }
        `}
      </style>
    </div>
  );
};

export default AdminDashboard;