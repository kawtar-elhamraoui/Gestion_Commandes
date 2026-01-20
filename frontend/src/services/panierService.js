// services/panierService.js
import { getCurrentUser } from './api';

export const panierService = {
  // Récupérer le panier de l'utilisateur
  getPanier: () => {
    const user = getCurrentUser();
    if (!user) return [];
    
    const key = `panier_${user.id}`;
    const savedPanier = localStorage.getItem(key);
    
    if (savedPanier) {
      try {
        return JSON.parse(savedPanier);
      } catch (error) {
        console.error('Erreur lors du parsing du panier:', error);
        localStorage.removeItem(key);
        return [];
      }
    }
    return [];
  },

  // Ajouter un produit au panier
  ajouterProduit: (produit) => {
    const user = getCurrentUser();
    if (!user) {
      throw new Error('Utilisateur non connecté');
    }

    const key = `panier_${user.id}`;
    
    // CORRECTION: Ne pas appeler getPanier() qui peut causer des boucles
    let panier = [];
    const savedPanier = localStorage.getItem(key);
    if (savedPanier) {
      try {
        panier = JSON.parse(savedPanier);
      } catch (error) {
        console.error('Erreur parsing panier:', error);
        localStorage.removeItem(key);
      }
    }
    
    // Vérifier si le produit existe déjà
    const produitExistant = panier.find(p => p.id === produit.id);
    
    if (produitExistant) {
      // Augmenter la quantité
      produitExistant.quantite += 1;
    } else {
      // Ajouter le produit
      panier.push({
        id: produit.id,
        nom: produit.nom,
        description: produit.description,
        prix: produit.prix,
        quantiteStock: produit.quantiteStock || 999,
        imageUrl: produit.imageUrl,
        quantite: 1
      });
    }
    
    localStorage.setItem(key, JSON.stringify(panier));
    return panier;
  },

  // Mettre à jour la quantité
  updateQuantite: (produitId, nouvelleQuantite) => {
    const user = getCurrentUser();
    if (!user) return [];

    const key = `panier_${user.id}`;
    
    let panier = [];
    const savedPanier = localStorage.getItem(key);
    if (savedPanier) {
      try {
        panier = JSON.parse(savedPanier);
      } catch (error) {
        console.error('Erreur parsing panier:', error);
        localStorage.removeItem(key);
        return [];
      }
    }
    
    panier = panier.map(item => {
      if (item.id === produitId) {
        return { ...item, quantite: nouvelleQuantite };
      }
      return item;
    });
    
    localStorage.setItem(key, JSON.stringify(panier));
    return panier;
  },

  // Retirer un produit
  retirerProduit: (produitId) => {
    const user = getCurrentUser();
    if (!user) return [];

    const key = `panier_${user.id}`;
    
    let panier = [];
    const savedPanier = localStorage.getItem(key);
    if (savedPanier) {
      try {
        panier = JSON.parse(savedPanier);
      } catch (error) {
        console.error('Erreur parsing panier:', error);
        localStorage.removeItem(key);
        return [];
      }
    }
    
    panier = panier.filter(item => item.id !== produitId);
    
    localStorage.setItem(key, JSON.stringify(panier));
    return panier;
  },

  // Vider le panier
  viderPanier: () => {
    const user = getCurrentUser();
    if (!user) return;

    const key = `panier_${user.id}`;
    localStorage.removeItem(key);
    return [];
  },

  // Compter les articles
  compterArticles: () => {
    const user = getCurrentUser();
    if (!user) return 0;
    
    const key = `panier_${user.id}`;
    const savedPanier = localStorage.getItem(key);
    
    if (savedPanier) {
      try {
        const panier = JSON.parse(savedPanier);
        return panier.reduce((total, item) => total + item.quantite, 0);
      } catch (error) {
        console.error('Erreur parsing panier:', error);
        return 0;
      }
    }
    return 0;
  },

  // Calculer le total du panier
  calculerTotal: () => {
    const user = getCurrentUser();
    if (!user) return 0;
    
    const key = `panier_${user.id}`;
    const savedPanier = localStorage.getItem(key);
    
    if (savedPanier) {
      try {
        const panier = JSON.parse(savedPanier);
        return panier.reduce((total, item) => {
          const prix = parseFloat(item.prix) || 0;
          const quantite = parseInt(item.quantite) || 0;
          return total + (prix * quantite);
        }, 0);
      } catch (error) {
        console.error('Erreur parsing panier:', error);
        return 0;
      }
    }
    return 0;
  }
};