import React from 'react';
import { Server, Shield, Zap, Code, Database, Lock, ArrowRight, CheckCircle } from 'lucide-react';

const features = [
  {
    icon: <Server size={36} />,
    title: 'Architecture Microservices',
    description: 'Système distribué avec des services indépendants pour une meilleure scalabilité et maintenabilité.',
    color: '#667eea',
    gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  },
  {
    icon: <Shield size={36} />,
    title: 'Sécurité renforcée',
    description: 'Authentification JWT, validation des données et protection contre les attaques courantes.',
    color: '#10b981',
    gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
  },
  {
    icon: <Zap size={36} />,
    title: 'Performance optimale',
    description: 'Temps de réponse rapide grâce à une architecture optimisée et une base de données dédiée par service.',
    color: '#f59e0b',
    gradient: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)'
  },
  {
    icon: <Code size={36} />,
    title: 'Stack moderne',
    description: 'Spring Boot, React, MySQL, Docker - Les technologies les plus demandées du marché.',
    color: '#8b5cf6',
    gradient: 'linear-gradient(135deg, #a78bfa 0%, #8b5cf6 100%)'
  },
  {
    icon: <Database size={36} />,
    title: 'Bases de données isolées',
    description: 'Chaque microservice possède sa propre base de données pour une meilleure isolation des données.',
    color: '#3b82f6',
    gradient: 'linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%)'
  },
  {
    icon: <Lock size={36} />,
    title: 'Communication sécurisée',
    description: 'API Gateway pour un point d entrée unique et sécurisé vers tous les services.',
    color: '#ef4444',
    gradient: 'linear-gradient(135deg, #f87171 0%, #ef4444 100%)'
  }
];

const FeaturesSection: React.FC = () => {
  return (
    <section id="features" style={{ 
      background: 'linear-gradient(180deg, #ffffff 0%, #f8fafc 50%, #ffffff 100%)',
      padding: '100px 0',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Decorative background elements */}
      <div style={{
        position: 'absolute',
        top: '10%',
        right: '-100px',
        width: '300px',
        height: '300px',
        background: 'radial-gradient(circle, rgba(102,126,234,0.1) 0%, transparent 70%)',
        borderRadius: '50%',
        filter: 'blur(60px)'
      }}></div>
      
      <div style={{
        position: 'absolute',
        bottom: '20%',
        left: '-100px',
        width: '400px',
        height: '400px',
        background: 'radial-gradient(circle, rgba(139,92,246,0.1) 0%, transparent 70%)',
        borderRadius: '50%',
        filter: 'blur(80px)'
      }}></div>

      <div className="container" style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px', position: 'relative', zIndex: 1 }}>
        {/* Section comment ça marche */}
        <div>
          <div style={{ textAlign: 'center', marginBottom: '70px' }}>
            
            <h2 style={{ 
              fontSize: '2.8rem',
              fontWeight: '800',
              marginBottom: '18px',
              color: '#0f172a',
              lineHeight: 1.2
            }}>
              Comment ça marche ?
            </h2>
            
            <p style={{ 
              fontSize: '1.15rem', 
              color: '#64748b',
              maxWidth: '600px',
              margin: '0 auto'
            }}>
              Un processus optimisé en 5 étapes pour votre satisfaction
            </p>
          </div>
          
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: '30px',
            flexWrap: 'wrap',
            position: 'relative',
            maxWidth: '1100px',
            margin: '0 auto'
          }}>
            {/* Connection line */}
            <div style={{
              position: 'absolute',
              top: '35px',
              left: '8%',
              right: '8%',
              height: '3px',
              background: 'linear-gradient(90deg, #667eea 0%, #8b5cf6 25%, #3b82f6 50%, #10b981 75%, #f59e0b 100%)',
              opacity: 0.25,
              zIndex: 0,
              borderRadius: '10px'
            }}></div>

            {[
              { step: '1', title: 'Inscription', desc: 'Créez votre compte en quelques clics', color: '#667eea', icon: '🚀' },
              { step: '2', title: 'Parcourir', desc: 'Découvrez notre catalogue de produits', color: '#8b5cf6', icon: '🔍' },
              { step: '3', title: 'Commander', desc: 'Ajoutez des produits à votre panier', color: '#3b82f6', icon: '🛒' },
              { step: '4', title: 'Payer', desc: 'Finalisez votre commande en toute sécurité', color: '#10b981', icon: '💳' },
              { step: '5', title: 'Suivi', desc: 'Suivez votre livraison en temps réel', color: '#f59e0b', icon: '📦' }
            ].map((item, idx) => (
              <div key={item.step} style={{ 
                textAlign: 'center',
                flex: '1',
                minWidth: '160px',
                position: 'relative',
                zIndex: 1
              }}>
                <div style={{
                  width: '70px',
                  height: '70px',
                  background: item.color,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: '1.6rem',
                  fontWeight: 'bold',
                  margin: '0 auto 24px',
                  boxShadow: `0 12px 32px ${item.color}40`,
                  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                  position: 'relative',
                  border: '4px solid white'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'scale(1.2) rotate(360deg)';
                  e.currentTarget.style.boxShadow = `0 16px 48px ${item.color}60`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'scale(1) rotate(0deg)';
                  e.currentTarget.style.boxShadow = `0 12px 32px ${item.color}40`;
                }}>
                  <span style={{ fontSize: '1.8rem' }}>{item.icon}</span>
                  <div style={{
                    position: 'absolute',
                    bottom: '-8px',
                    right: '-8px',
                    width: '28px',
                    height: '28px',
                    background: 'white',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.85rem',
                    fontWeight: 'bold',
                    color: item.color,
                    border: `2px solid ${item.color}`,
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                  }}>
                    {item.step}
                  </div>
                </div>
                
                <h4 style={{ 
                  marginBottom: '12px', 
                  color: '#0f172a',
                  fontSize: '1.2rem',
                  fontWeight: '700'
                }}>
                  {item.title}
                </h4>
                
                <p style={{ 
                  color: '#64748b', 
                  fontSize: '0.98rem',
                  lineHeight: 1.6,
                  padding: '10px'
                }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;