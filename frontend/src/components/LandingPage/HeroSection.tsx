import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingBag, ArrowRight, Shield, Zap, Users, Sparkles } from 'lucide-react';

const HeroSection: React.FC = () => {
  const navigate = useNavigate();

  return (
    <section style={{ 
      padding: '120px 0 80px',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Animated background elements */}
      <div style={{
        position: 'absolute',
        top: '20%',
        left: '10%',
        width: '400px',
        height: '400px',
        background: 'radial-gradient(circle, rgba(255,255,255,0.2) 0%, transparent 70%)',
        borderRadius: '50%',
        filter: 'blur(60px)',
        animation: 'float 8s ease-in-out infinite'
      }}></div>
      
      <div style={{
        position: 'absolute',
        bottom: '10%',
        right: '10%',
        width: '500px',
        height: '500px',
        background: 'radial-gradient(circle, rgba(255,215,0,0.2) 0%, transparent 70%)',
        borderRadius: '50%',
        filter: 'blur(80px)',
        animation: 'float 10s ease-in-out infinite reverse'
      }}></div>

      <div className="container" style={{ 
        maxWidth: '1200px', 
        margin: '0 auto', 
        padding: '0 20px',
        position: 'relative', 
        zIndex: 1 
      }}>
        <div style={{ 
          display: 'grid',
          gridTemplateColumns: '1fr',
          gap: '60px',
          alignItems: 'center'
        }}>
          
          {/* Texte principal */}
          <div style={{ textAlign: 'center', maxWidth: '900px', margin: '0 auto' }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              background: 'rgba(255,255,255,0.15)',
              padding: '8px 20px',
              borderRadius: '50px',
              marginBottom: '30px',
              border: '1px solid rgba(255,255,255,0.25)',
              backdropFilter: 'blur(10px)'
            }}>
              <Sparkles size={16} color="#ffd700" />
              <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>Architecture Microservices Moderne</span>
            </div>

            <h1 style={{ 
              fontSize: '3.5rem',
              fontWeight: '800', 
              lineHeight: 1.1,
              marginBottom: '25px',
              color: 'white',
              textShadow: '0 2px 20px rgba(0,0,0,0.2)'
            }}>
              Commandez en ligne,<br />
              <span style={{ 
                color: '#ffd700',
                textShadow: '0 2px 20px rgba(255,215,0,0.3)'
              }}>
                Livraison ultra-rapide
              </span>
            </h1>
            
            <p style={{ 
              fontSize: '1.25rem',
              color: 'rgba(255,255,255,0.95)',
              marginBottom: '40px',
              lineHeight: 1.7,
              maxWidth: '700px',
              margin: '0 auto 40px',
              textShadow: '0 1px 10px rgba(0,0,0,0.1)'
            }}>
              Découvrez notre plateforme de commandes basée sur une architecture microservices. 
              Simple, sécurisé et performant.
            </p>

            {/* Boutons */}
            <div style={{ 
              display: 'flex', 
              gap: '20px',
              justifyContent: 'center',
              marginBottom: '50px',
              flexWrap: 'wrap'
            }}>
              <button
                onClick={() => navigate('/register')}
                style={{
                  background: '#ffd700',
                  color: '#333',
                  fontSize: '1.1rem',
                  padding: '16px 40px',
                  border: 'none',
                  borderRadius: '12px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '10px',
                  boxShadow: '0 10px 30px rgba(255,215,0,0.4)',
                  transition: 'all 0.3s ease',
                  transform: 'translateY(0)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-3px)';
                  e.currentTarget.style.boxShadow = '0 15px 40px rgba(255,215,0,0.5)';
                  e.currentTarget.style.background = '#ffed4e';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 10px 30px rgba(255,215,0,0.4)';
                  e.currentTarget.style.background = '#ffd700';
                }}
              >
                Commencer maintenant
                <ArrowRight size={22} />
              </button>
              
              <button
                onClick={() => navigate('/login')}
                style={{
                  background: 'rgba(255,255,255,0.15)',
                  color: 'white',
                  border: '2px solid rgba(255,255,255,0.4)',
                  fontSize: '1.1rem',
                  padding: '16px 40px',
                  borderRadius: '12px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  backdropFilter: 'blur(10px)',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.25)';
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.6)';
                  e.currentTarget.style.transform = 'translateY(-3px)';
                  e.currentTarget.style.boxShadow = '0 10px 30px rgba(255,255,255,0.2)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.15)';
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.4)';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                Se connecter
              </button>
            </div>

            {/* Statistiques */}
            <div style={{ 
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '30px',
              maxWidth: '800px',
              margin: '0 auto'
            }}>
              {[
                { icon: <Users size={28} />, value: '10K+', label: 'Clients satisfaits', color: '#ffd700' },
                { icon: <ShoppingBag size={28} />, value: '500+', label: 'Produits disponibles', color: '#ffed4e' },
                { icon: <Zap size={28} />, value: '99.9%', label: 'Disponibilité', color: '#ffd700' }
              ].map((stat, index) => (
                <div key={index} style={{
                  background: 'rgba(255,255,255,0.1)',
                  backdropFilter: 'blur(10px)',
                  borderRadius: '16px',
                  padding: '25px',
                  border: '1px solid rgba(255,255,255,0.2)',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.2)';
                  e.currentTarget.style.transform = 'translateY(-5px)';
                  e.currentTarget.style.boxShadow = '0 10px 30px rgba(255,255,255,0.15)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}>
                  <div style={{ color: stat.color, marginBottom: '10px' }}>
                    {stat.icon}
                  </div>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '5px' }}>
                    {stat.value}
                  </div>
                  <div style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.9rem' }}>
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-20px) scale(1.05); }
        }
      `}</style>
    </section>
  );
};

export default HeroSection;