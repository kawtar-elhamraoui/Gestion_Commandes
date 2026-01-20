
import React from 'react';
import Navbar from '../Navigation/Navbar';
import HeroSection from './HeroSection';
import Footer from './Footer';
import FeaturesSection from './FeaturesSection';

const LandingPage: React.FC = () => {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <HeroSection />
      <FeaturesSection />
      <Footer />
    </div>
  );
};

export default LandingPage;