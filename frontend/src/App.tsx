import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './styles/global.css';

// Import des composants
import ErrorBoundary from './components/ErrorBoundary/ErrorBoundary';
import LandingPage from './components/LandingPage/LandingPage';
import Login from './components/Login/Login';
import Register from './components/Register/Register';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import ProduitsPage from './pages/ProduitsPage';
import PanierPage from './pages/PanierPage';
import GestionProduits from './pages/admin/GestionProduits';
import GestionCommandes from './pages/admin/GestionCommandes';
import MesCommandes from './pages/Commandes/MesCommandes';
import VerifyEmail from './components/VerifyEmail/VerifyEmail';

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <div className="App">
          <Routes>
            {/* Routes publiques */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/produits" element={<ProduitsPage />} />
            <Route path="/panier" element={<PanierPage />} />
            
            {/* Routes client */}
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/mes-commandes" element={<MesCommandes />} />
            
            {/* Routes admin */}
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/produits" element={<GestionProduits />} />
            <Route path="/admin/commandes" element={<GestionCommandes />} />
            <Route path="/verify-email" element={<VerifyEmail />} />
          </Routes>
        </div>
      </Router>
    </ErrorBoundary>
  );
}

export default App;