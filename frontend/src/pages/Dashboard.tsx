import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, LogOut, ShoppingBag, Package, Settings, ShoppingCart, History } from 'lucide-react';
import Navbar from '../components/Navigation/Navbar';
import { getCurrentUser, logout } from '../services/api';

const Dashboard: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      navigate('/login');
    } else {
    
      const userRoles = currentUser.roles || [];
      if (userRoles.includes('ROLE_ADMIN')) {
        navigate('/admin/dashboard');
      } else {
        setUser(currentUser);
      }
    }
  }, [navigate]);

  const handleLogout = () => {
    logout();
  };

  if (!user) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        background: '#f8fafc',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        <div>Chargement...</div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
      <Navbar />
      
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
        
        <div style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          borderRadius: '16px',
          padding: '40px',
          color: 'white',
          marginBottom: '40px',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <div style={{ position: 'relative', zIndex: 1 }}>
            <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '10px' }}>
              Bienvenue, {user.nom} !
            </h1>
            <p style={{ fontSize: '1.1rem', opacity: 0.9 }}>
              Gérez vos commandes et vos informations personnelles
            </p>
          </div>
          <div style={{
            position: 'absolute',
            right: '40px',
            top: '50%',
            transform: 'translateY(-50%)',
            background: 'rgba(255, 255, 255, 0.2)',
            borderRadius: '50%',
            padding: '30px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <User size={60} />
          </div>
        </div>

        
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '25px',
          marginBottom: '40px'
        }}>
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '30px',
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'transform 0.3s, box-shadow 0.3s',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-5px)';
            e.currentTarget.style.boxShadow = '0 10px 25px rgba(0, 0, 0, 0.15)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
          }}
          onClick={() => navigate('/produits')}
          >
            <div style={{
              width: '70px',
              height: '70px',
              background: 'linear-gradient(135deg, #4299e1 0%, #3182ce 100%)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px'
            }}>
              <ShoppingBag size={32} color="white" />
            </div>
            <h3 style={{ fontSize: '1.4rem', fontWeight: '600', marginBottom: '10px', color: '#333' }}>
              Voir les produits
            </h3>
            <p style={{ color: '#666', fontSize: '0.95rem' }}>
              Parcourir notre catalogue et commander
            </p>
          </div>

          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '30px',
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'transform 0.3s, box-shadow 0.3s',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-5px)';
            e.currentTarget.style.boxShadow = '0 10px 25px rgba(0, 0, 0, 0.15)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
          }}
          onClick={() => navigate('/panier')}
          >
            <div style={{
              width: '70px',
              height: '70px',
              background: 'linear-gradient(135deg, #48bb78 0%, #38a169 100%)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px'
            }}>
              <ShoppingCart size={32} color="white" />
            </div>
            <h3 style={{ fontSize: '1.4rem', fontWeight: '600', marginBottom: '10px', color: '#333' }}>
              Mon panier
            </h3>
            <p style={{ color: '#666', fontSize: '0.95rem' }}>
              Consulter et gérer mon panier
            </p>
          </div>

          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '30px',
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'transform 0.3s, box-shadow 0.3s',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-5px)';
            e.currentTarget.style.boxShadow = '0 10px 25px rgba(0, 0, 0, 0.15)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
          }}
          onClick={() => navigate('/mes-commandes')}
          >
            <div style={{
              width: '70px',
              height: '70px',
              background: 'linear-gradient(135deg, #9f7aea 0%, #805ad5 100%)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px'
            }}>
              <History size={32} color="white" />
            </div>
            <h3 style={{ fontSize: '1.4rem', fontWeight: '600', marginBottom: '10px', color: '#333' }}>
              Mes commandes
            </h3>
            <p style={{ color: '#666', fontSize: '0.95rem' }}>
              Consulter l'historique de mes commandes
            </p>
          </div>
        </div>

        {/* Informations utilisateur */}
        <div style={{
          background: 'white',
          borderRadius: '16px',
          padding: '30px',
          marginBottom: '40px',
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
            <User size={24} />
            Informations personnelles
          </h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
            <div style={{ padding: '20px', background: '#f8fafc', borderRadius: '12px' }}>
              <div style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '8px' }}>Nom</div>
              <div style={{ fontSize: '1.1rem', fontWeight: '500', color: '#334155' }}>{user.nom}</div>
            </div>
            
            <div style={{ padding: '20px', background: '#f8fafc', borderRadius: '12px' }}>
              <div style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '8px' }}>Email</div>
              <div style={{ fontSize: '1.1rem', fontWeight: '500', color: '#334155' }}>{user.email}</div>
            </div>
            
            <div style={{ padding: '20px', background: '#f8fafc', borderRadius: '12px' }}>
              <div style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '8px' }}>Rôle</div>
              <div style={{ fontSize: '1.1rem', fontWeight: '500', color: '#334155' }}>
                <span style={{
                  background: '#3b82f6',
                  color: 'white',
                  padding: '6px 16px',
                  borderRadius: '20px',
                  fontSize: '14px',
                  fontWeight: '500'
                }}>
                  {user.roles?.[0]?.replace('ROLE_', '') || 'CLIENT'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bouton Déconnexion */}
        <div style={{ textAlign: 'center' }}>
          <button
            onClick={handleLogout}
            style={{
              padding: '12px 30px',
              background: 'white',
              color: '#ef4444',
              border: '2px solid #ef4444',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              transition: 'all 0.3s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#ef4444';
              e.currentTarget.style.color = 'white';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'white';
              e.currentTarget.style.color = '#ef4444';
            }}
          >
            <LogOut size={20} />
            Déconnexion
          </button>
        </div>
      </div>
      
    </div>
    
  );
};

export default Dashboard;