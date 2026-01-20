import React from 'react';
import { ShoppingCart, Mail, Phone, MapPin, Github, Linkedin, Twitter, Send } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer id="about" style={{ 
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
      color: 'white',
      padding: '80px 0 30px',
      marginTop: 'auto',
      position: 'relative',
      overflow: 'hidden',
      
    }}>
      {/* Background decoration */}
      <div style={{
        position: 'absolute',
        top: '0',
        left: '0',
        right: '0',
        height: '1px',
        background: 'linear-gradient(90deg, transparent 0%, #667eea 50%, transparent 100%)'
      }}></div>

      <div className="container" style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '50px',
          marginBottom: '60px'
        }}>
          {/* Logo et description */}
          <div>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '12px', 
              marginBottom: '25px' 
            }}>
              <div style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                padding: '10px',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <ShoppingCart size={28} color="white" />
              </div>
              <span style={{ 
                fontSize: '1.8rem', 
                fontWeight: 'bold',
                background: 'linear-gradient(135deg, #ffffff 0%, #e0e7ff 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              }}>
                Shop<span style={{ 
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text'
                }}>Express</span>
              </span>
            </div>
            <p style={{ 
              color: '#94a3b8', 
              lineHeight: 1.7, 
              marginBottom: '25px',
              fontSize: '1rem'
            }}>
              Plateforme de commandes en ligne basée sur une architecture microservices moderne.
              Développée avec Spring Boot et React pour une expérience utilisateur optimale.
            </p>
            <div style={{ display: 'flex', gap: '12px' }}>
              {[
                { icon: <Github size={20} />, href: '#' },
                { icon: <Linkedin size={20} />, href: '#' },
                { icon: <Twitter size={20} />, href: '#' }
              ].map((social, index) => (
                <a 
                  key={index}
                  href={social.href} 
                  style={{ 
                    width: '44px',
                    height: '44px',
                    background: 'rgba(102,126,234,0.1)',
                    border: '1px solid rgba(102,126,234,0.2)',
                    borderRadius: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#94a3b8',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
                    e.currentTarget.style.color = 'white';
                    e.currentTarget.style.transform = 'translateY(-3px)';
                    e.currentTarget.style.boxShadow = '0 10px 20px rgba(102,126,234,0.3)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(102,126,234,0.1)';
                    e.currentTarget.style.color = '#94a3b8';
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

         

          {/* Contact */}
          <div>
            <h4 style={{ 
              fontSize: '1.3rem', 
              marginBottom: '25px', 
              color: '#fff',
              fontWeight: '700'
            }}>
              Contact
            </h4>
            <div style={{ color: '#94a3b8' }}>
              {[
                { icon: <Mail size={18} />, text: 'kawtarelhamraoui11.com' },
                { icon: <Phone size={18} />, text: '+212 6 91 08 66 70' },
                { icon: <MapPin size={18} />, text: 'Casablanca, Maroc' }
              ].map((contact, index) => (
                <div 
                  key={index}
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '12px', 
                    marginBottom: '18px',
                    padding: '12px',
                    background: 'rgba(255,255,255,0.03)',
                    borderRadius: '10px',
                    border: '1px solid rgba(255,255,255,0.05)',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
                    e.currentTarget.style.borderColor = 'rgba(102,126,234,0.3)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)';
                  }}
                >
                  <div style={{ color: '#667eea' }}>
                    {contact.icon}
                  </div>
                  <span style={{ fontSize: '0.95rem' }}>{contact.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div style={{
          borderTop: '1px solid rgba(255,255,255,0.1)',
          paddingTop: '35px',
          textAlign: 'center',
          color: '#94a3b8'
        }}>
          <p style={{ marginBottom: '10px', fontSize: '1rem' }}>
            © {new Date().getFullYear()} ShopExpress.
          </p>
          
        </div>
      </div>
    </footer>
  );
};

export default Footer;