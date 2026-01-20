import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, Menu, X } from 'lucide-react';
import { getCurrentUser } from '../../services/api';

const Navbar: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [user, setUser] = useState<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Vérifier la taille de l'écran
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    // Récupérer l'utilisateur connecté
    const currentUser = getCurrentUser();
    setUser(currentUser);

    return () => {
      window.removeEventListener('resize', checkMobile);
    };
  }, []);

  const navItems = [
    { name: 'Accueil', path: '/' },
    { name: 'Comment ça marche', path: '#features' },
    { name: 'À propos', path: '#about' },
  ];

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
  };

  // Styles
  const navbarStyle: React.CSSProperties = {
    background: 'white',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    position: 'sticky',
    top: 0,
    zIndex: 1000,
  };

  const containerStyle: React.CSSProperties = {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: isMobile ? '0 15px' : '0 20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: '80px',
  };

  const navLinksStyle: React.CSSProperties = {
    display: isMobile ? 'none' : 'flex',
    gap: '30px',
    alignItems: 'center',
  };

  const mobileMenuStyle: React.CSSProperties = {
    position: 'absolute',
    top: '80px',
    left: 0,
    right: 0,
    background: 'white',
    padding: '20px',
    boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
    zIndex: 1000,
  };

  const isAdmin = user?.roles?.includes('ROLE_ADMIN');

  return (
    <nav style={navbarStyle}>
      <div style={containerStyle}>
        {/* Logo */}
        <div 
          style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }} 
          onClick={() => navigate('/')}
        >
          <ShoppingCart size={32} color="#667eea" />
          <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#333' }}>
            Shop<span style={{ color: '#667eea' }}>Express</span>
          </span>
        </div>

        {/* Menu Desktop */}
        <div style={navLinksStyle}>
          {navItems.map((item) => (
            <a
              key={item.name}
              href={item.path}
              style={{
                textDecoration: 'none',
                color: '#555',
                fontWeight: '500',
                transition: 'color 0.3s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#667eea')}
              onMouseLeave={(e) => (e.currentTarget.style.color = '#555')}
            >
              {item.name}
            </a>
          ))}

          {/* Liens selon l'état de connexion et le rôle */}
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginLeft: '20px' }}>
              <span style={{ color: '#555', fontWeight: '500' }}>
                Bonjour, {user.nom}
              </span>
              {isAdmin ? (
                <button
                  onClick={() => navigate('/admin/dashboard')}
                  style={{ 
                    padding: '8px 16px',
                    background: '#059669',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: '600',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  <User size={18} />
                  Admin
                </button>
              ) : (
                <button
                  onClick={() => navigate('/dashboard')}
                  style={{ 
                    padding: '8px 16px',
                    background: '#3b82f6',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: '600',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  <User size={18} />
                  Mon compte
                </button>
              )}
              <button
                onClick={handleLogout}
                style={{ 
                  padding: '8px 16px',
                  background: '#ef4444',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: '600'
                }}
              >
                Déconnexion
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '15px', marginLeft: '20px' }}>
              <button
                onClick={() => navigate('/login')}
                style={{ 
                  padding: '10px 20px',
                  background: 'white',
                  color: '#667eea',
                  border: '2px solid #667eea',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <User size={18} />
                Connexion
              </button>
              <button
                onClick={() => navigate('/register')}
                style={{ 
                  padding: '10px 20px',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: '600'
                }}
              >
                S'inscrire
              </button>
            </div>
          )}
        </div>

        {/* Menu Mobile Toggle */}
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            display: isMobile ? 'block' : 'none'
          }}
        >
          {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {/* Menu Mobile */}
      {isMenuOpen && isMobile && (
        <div style={mobileMenuStyle}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {navItems.map((item) => (
              <a
                key={item.name}
                href={item.path}
                style={{
                  textDecoration: 'none',
                  color: '#555',
                  padding: '10px 0',
                  borderBottom: '1px solid #eee',
                }}
                onClick={() => setIsMenuOpen(false)}
              >
                {item.name}
              </a>
            ))}
            
            {user ? (
              <>
                {isAdmin ? (
                  <button
                    onClick={() => { navigate('/admin/dashboard'); setIsMenuOpen(false); }}
                    style={{ 
                      width: '100%',
                      padding: '12px',
                      background: '#059669',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontWeight: '600',
                      marginTop: '10px'
                    }}
                  >
                    Tableau Admin
                  </button>
                ) : (
                  <button
                    onClick={() => { navigate('/dashboard'); setIsMenuOpen(false); }}
                    style={{ 
                      width: '100%',
                      padding: '12px',
                      background: '#3b82f6',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontWeight: '600',
                      marginTop: '10px'
                    }}
                  >
                    Mon compte
                  </button>
                )}
                <button
                  onClick={() => { navigate('/produits'); setIsMenuOpen(false); }}
                  style={{ 
                    width: '100%',
                    padding: '12px',
                    background: '#4299e1',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: '600'
                  }}
                >
                  Produits
                </button>
                <button
                  onClick={() => { navigate('/panier'); setIsMenuOpen(false); }}
                  style={{ 
                    width: '100%',
                    padding: '12px',
                    background: '#48bb78',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: '600'
                  }}
                >
                  Panier
                </button>
                <button
                  onClick={() => { handleLogout(); setIsMenuOpen(false); }}
                  style={{ 
                    width: '100%',
                    padding: '12px',
                    background: '#ef4444',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: '600'
                  }}
                >
                  Déconnexion
                </button>
              </>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
                <button
                  onClick={() => { navigate('/login'); setIsMenuOpen(false); }}
                  style={{ 
                    width: '100%',
                    padding: '12px',
                    background: 'white',
                    color: '#667eea',
                    border: '2px solid #667eea',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: '600'
                  }}
                >
                  Connexion
                </button>
                <button
                  onClick={() => { navigate('/register'); setIsMenuOpen(false); }}
                  style={{ 
                    width: '100%',
                    padding: '12px',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: '600'
                  }}
                >
                  S'inscrire
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;