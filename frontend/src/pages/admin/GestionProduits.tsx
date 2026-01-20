import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit, Trash2, Package, Search, Filter, Upload } from 'lucide-react';
import Navbar from '../../components/Navigation/Navbar';
import { getCurrentUser } from '../../services/api';
import api from '../../services/api';

const GestionProduits: React.FC = () => {
  const [produits, setProduits] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduit, setEditingProduit] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategorie, setSelectedCategorie] = useState('');
  const [categories, setCategories] = useState<string[]>([]);
  const [user, setUser] = useState<any>(null);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    nom: '',
    description: '',
    prix: '',
    quantiteStock: '',
    categorie: '',
    imageUrl: ''
  });

  const [imagePreview, setImagePreview] = useState<string>('');

 useEffect(() => {
  const currentUser = getCurrentUser();
  if (!currentUser || !currentUser.roles?.includes('ROLE_ADMIN')) {
    navigate('/login');
    return;
  }
  setUser(currentUser);
}, [navigate]);

useEffect(() => {
  if (user && user.id) {
    fetchProduits();
  }
}, [user]);

  const fetchProduits = async () => {
    try {
      // IMPORTANT: Récupérer SEULEMENT les produits de CET admin
      const response = await api.get(`/produits/admin/${user.id}`);
      setProduits(response.data);
      
      // Extraire les catégories uniques
      const uniqueCategories = Array.from(
        new Set(response.data.map((p: any) => p.categorie).filter(Boolean))
      ) as string[];
      setCategories(uniqueCategories);
    } catch (error) {
      console.error('Erreur:', error);
      alert('Erreur lors du chargement des produits');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    
    // Prévisualisation d'image
    if (name === 'imageUrl' && value) {
      setImagePreview(value);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      alert('Vous devez être connecté');
      return;
    }

    // CORRECTION: Utiliser "adminId" au lieu de "createdBy"
    const produitData = {
      nom: formData.nom,
      description: formData.description,
      prix: parseFloat(formData.prix),
      quantiteStock: parseInt(formData.quantiteStock),
      categorie: formData.categorie,
      imageUrl: formData.imageUrl,
      adminId: user.id // ← LE PLUS IMPORTANT !
    };

    try {
      if (editingProduit) {
        // Mettre à jour - envoyez aussi adminId
        await api.put(`/produits/${editingProduit.id}`, {
          ...produitData,
          adminId: user.id
        });
      } else {
        // Créer
        await api.post('/produits', produitData);
      }
      
      resetForm();
      fetchProduits();
      alert(editingProduit ? 'Produit mis à jour avec succès!' : 'Produit créé avec succès!');
    } catch (error: any) {
      console.error('Erreur:', error);
      const errorMsg = error.response?.data?.message || error.response?.data || 'Erreur lors de l\'enregistrement';
      alert('Erreur: ' + errorMsg);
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
    setImagePreview(produit.imageUrl || '');
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce produit?')) {
      return;
    }

    try {
      // AJOUTEZ adminId comme paramètre
      await api.delete(`/produits/${id}?adminId=${user.id}`);
      fetchProduits();
      alert('Produit supprimé avec succès!');
    } catch (error: any) {
      console.error('Erreur:', error);
      alert('Erreur lors de la suppression');
    }
  };

  const resetForm = () => {
    setFormData({
      nom: '',
      description: '',
      prix: '',
      quantiteStock: '',
      categorie: '',
      imageUrl: ''
    });
    setImagePreview('');
    setEditingProduit(null);
    setShowModal(false);
  };

  const filteredProduits = produits.filter(produit => {
    const matchesSearch = produit.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         produit.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategorie = !selectedCategorie || produit.categorie === selectedCategorie;
    return matchesSearch && matchesCategorie;
  });

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
        <Navbar />
        <div style={{ textAlign: 'center', padding: '100px' }}>
          <div style={{ 
            display: 'inline-block',
            width: '50px',
            height: '50px',
            border: '4px solid #f3f3f3',
            borderTop: '4px solid #059669',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }}></div>
          <p style={{ marginTop: '20px', color: '#64748b' }}>
            Chargement des produits...
          </p>
          <style>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
      <Navbar />
      
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '40px 20px' }}>
        {/* En-tête */}
        <div style={{
          background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
          borderRadius: '16px',
          padding: '40px',
          color: 'white',
          marginBottom: '40px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '10px' }}>
                Gestion des Produits
              </h1>
              <p style={{ fontSize: '1.1rem', opacity: 0.9 }}>
                {user ? `Admin: ${user.nom} (ID: ${user.id}) - ` : ''}Gérez votre catalogue de produits
              </p>
            </div>
            <button
              onClick={() => setShowModal(true)}
              style={{
                padding: '12px 24px',
                background: 'rgba(255, 255, 255, 0.2)',
                color: 'white',
                border: '2px solid white',
                borderRadius: '8px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}
            >
              <Plus size={20} />
              Ajouter un produit
            </button>
          </div>
        </div>

        {/* Barre de recherche et filtres */}
        <div style={{
          background: 'white',
          borderRadius: '16px',
          padding: '30px',
          marginBottom: '30px',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
        }}>
          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: '300px' }}>
              <div style={{ position: 'relative' }}>
                <Search size={20} style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#94a3b8'
                }} />
                <input
                  type="text"
                  placeholder="Rechercher un produit..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 12px 12px 40px',
                    border: '2px solid #e2e8f0',
                    borderRadius: '8px',
                    fontSize: '16px'
                  }}
                />
              </div>
            </div>
            
            <div style={{ minWidth: '200px' }}>
              <select
                value={selectedCategorie}
                onChange={(e) => setSelectedCategorie(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '2px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '16px',
                  background: 'white'
                }}
              >
                <option value="">Toutes les catégories</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Tableau des produits */}
        <div style={{
          background: 'white',
          borderRadius: '16px',
          padding: '30px',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
        }}>
          <h2 style={{ 
            fontSize: '1.5rem', 
            fontWeight: '600', 
            marginBottom: '25px', 
            color: '#333',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <Package size={24} />
            Mes produits ({filteredProduits.length})
          </h2>
          
          {filteredProduits.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px' }}>
              <Package size={48} style={{ color: '#cbd5e1', marginBottom: '20px' }} />
              <h3 style={{ fontSize: '1.5rem', color: '#64748b', marginBottom: '10px' }}>
                Aucun produit trouvé
              </h3>
              <p style={{ color: '#94a3b8' }}>
                {produits.length === 0 
                  ? 'Commencez par ajouter votre premier produit' 
                  : 'Essayez de modifier vos critères de recherche'}
              </p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#64748b', width: '50px' }}>ID</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#64748b' }}>Produit</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#64748b' }}>Catégorie</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#64748b' }}>Prix (DH)</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#64748b' }}>Stock</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#64748b' }}>Créé le</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#64748b' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProduits.map((produit) => (
                    <tr key={produit.id} 
                        style={{ 
                          borderBottom: '1px solid #e2e8f0', 
                          transition: 'background 0.3s',
                          cursor: 'pointer'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.background = '#f8fafc'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                        onClick={() => handleEdit(produit)}>
                      <td style={{ padding: '12px', fontWeight: '500' }}>{produit.id}</td>
                      <td style={{ padding: '12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                          <div style={{
                            width: '50px',
                            height: '50px',
                            background: produit.imageUrl 
                              ? `url(${produit.imageUrl}) center/cover`
                              : '#e2e8f0',
                            borderRadius: '8px'
                          }} />
                          <div>
                            <div style={{ fontWeight: '500', color: '#333' }}>{produit.nom}</div>
                            <div style={{ fontSize: '14px', color: '#64748b', marginTop: '4px' }}>
                              {produit.description?.substring(0, 60)}...
                            </div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '12px' }}>
                        {produit.categorie ? (
                          <span style={{
                            padding: '4px 12px',
                            background: '#e2e8f0',
                            color: '#64748b',
                            borderRadius: '20px',
                            fontSize: '14px',
                            fontWeight: '500'
                          }}>
                            {produit.categorie}
                          </span>
                        ) : (
                          <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>Non catégorisé</span>
                        )}
                      </td>
                      <td style={{ padding: '12px', fontWeight: '600', color: '#059669' }}>
                        {produit.prix} DH
                      </td>
                      <td style={{ padding: '12px' }}>
                        <span style={{
                          padding: '6px 12px',
                          borderRadius: '20px',
                          fontSize: '14px',
                          fontWeight: '500',
                          background: produit.quantiteStock > 20 ? '#d1fae5' : 
                                     produit.quantiteStock > 5 ? '#fef3c7' : '#fee2e2',
                          color: produit.quantiteStock > 20 ? '#065f46' : 
                                 produit.quantiteStock > 5 ? '#92400e' : '#991b1b'
                        }}>
                          {produit.quantiteStock} unités
                        </span>
                      </td>
                      <td style={{ padding: '12px', fontSize: '14px', color: '#64748b' }}>
                        {new Date(produit.createdAt).toLocaleDateString('fr-FR')}
                      </td>
                      <td style={{ padding: '12px' }}>
                        <div style={{ display: 'flex', gap: '10px' }}>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEdit(produit);
                            }}
                            style={{
                              padding: '6px 12px',
                              background: '#3b82f6',
                              color: 'white',
                              border: 'none',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '5px',
                              fontSize: '14px'
                            }}
                          >
                            <Edit size={14} />
                            Modifier
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(produit.id);
                            }}
                            style={{
                              padding: '6px 12px',
                              background: '#ef4444',
                              color: 'white',
                              border: 'none',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '5px',
                              fontSize: '14px'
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
      </div>

      {/* Modal Ajouter/Modifier Produit */}
      {showModal && (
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
          zIndex: 1000,
          padding: '20px'
        }}>
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '40px',
            width: '90%',
            maxWidth: '700px',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <h2 style={{ fontSize: '1.8rem', color: '#333', marginBottom: '10px' }}>
              {editingProduit ? 'Modifier le produit' : 'Ajouter un nouveau produit'}
            </h2>
            <p style={{ color: '#666', marginBottom: '20px', fontSize: '14px' }}>
              {user ? `Créé pour l'admin: ${user.nom} (ID: ${user.id})` : ''}
            </p>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
              {/* Formulaire */}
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
                    rows={4}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '2px solid #e2e8f0',
                      borderRadius: '8px',
                      fontSize: '16px',
                      resize: 'vertical'
                    }}
                    placeholder="Dernière génération d'iPhone avec écran Super Retina XDR..."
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
                    placeholder="15000.00"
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
                    list="categories"
                  />
                  <datalist id="categories">
                    {categories.map(cat => (
                      <option key={cat} value={cat} />
                    ))}
                  </datalist>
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
                  <small style={{ display: 'block', marginTop: '5px', color: '#666', fontSize: '14px' }}>
                    Exemples: https://images.unsplash.com/photo-1511707171634-5f897ff02aa9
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
                      cursor: 'pointer'
                    }}
                  >
                    {editingProduit ? 'Mettre à jour' : 'Enregistrer'}
                  </button>
                  <button
                    type="button"
                    onClick={resetForm}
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

              {/* Prévisualisation */}
              <div>
                <h3 style={{ fontSize: '1.2rem', color: '#333', marginBottom: '20px' }}>
                  Prévisualisation
                </h3>
                
                <div style={{
                  border: '2px dashed #e2e8f0',
                  borderRadius: '12px',
                  padding: '30px',
                  textAlign: 'center',
                  background: '#f8fafc'
                }}>
                  {imagePreview ? (
                    <div>
                      <div style={{
                        width: '100%',
                        height: '200px',
                        background: `url(${imagePreview}) center/cover`,
                        borderRadius: '8px',
                        marginBottom: '20px'
                      }} />
                      <h4 style={{ fontSize: '1.3rem', fontWeight: '600', color: '#333' }}>
                        {formData.nom || 'Nom du produit'}
                      </h4>
                      <p style={{ color: '#64748b', marginBottom: '15px' }}>
                        {formData.description || 'Description du produit...'}
                      </p>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#059669' }}>
                          {formData.prix ? `${formData.prix} DH` : '0.00 DH'}
                        </div>
                        <div style={{ color: '#64748b' }}>
                          Stock: <strong>{formData.quantiteStock || 0} unités</strong>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div style={{ padding: '40px' }}>
                      <Upload size={48} style={{ color: '#cbd5e1', marginBottom: '20px' }} />
                      <p style={{ color: '#94a3b8' }}>
                        {formData.nom 
                          ? 'Entrez une URL d\'image pour voir la prévisualisation' 
                          : 'Remplissez le formulaire pour voir la prévisualisation'}
                      </p>
                    </div>
                  )}
                </div>

                {/* Exemples d'URLs d'images */}
                <div style={{ marginTop: '20px' }}>
                  <h4 style={{ fontSize: '1rem', color: '#555', marginBottom: '10px' }}>
                    Exemples d'images gratuites:
                  </h4>
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    {[
                      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9',
                      'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f',
                      'https://images.unsplash.com/photo-1542291026-7eec264c27ff',
                      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e'
                    ].map((url, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => {
                          setFormData({ ...formData, imageUrl: url });
                          setImagePreview(url);
                        }}
                        style={{
                          padding: '8px',
                          background: '#e2e8f0',
                          border: 'none',
                          borderRadius: '6px',
                          cursor: 'pointer'
                        }}
                      >
                        <div style={{
                          width: '60px',
                          height: '60px',
                          background: `url(${url}) center/cover`,
                          borderRadius: '4px'
                        }} />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GestionProduits;