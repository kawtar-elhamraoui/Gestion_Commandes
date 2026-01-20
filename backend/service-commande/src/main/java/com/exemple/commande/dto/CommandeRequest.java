package com.exemple.commande.dto;

import java.util.List;

public class CommandeRequest {
    
    private Long clientId;
    private String adresseLivraison;
    private List<LigneCommandeRequest> lignes;
    
    
    public CommandeRequest() {
    }
    
    public CommandeRequest(Long clientId, String adresseLivraison, List<LigneCommandeRequest> lignes) {
        this.clientId = clientId;
        this.adresseLivraison = adresseLivraison;
        this.lignes = lignes;
    }
    
    public Long getClientId() {
        return clientId;
    }
    
    public String getAdresseLivraison() {
        return adresseLivraison;
    }
    
    public List<LigneCommandeRequest> getLignes() {
        return lignes;
    }
    
    // Setters
    public void setClientId(Long clientId) {
        this.clientId = clientId;
    }
    
    public void setAdresseLivraison(String adresseLivraison) {
        this.adresseLivraison = adresseLivraison;
    }
    
    public void setLignes(List<LigneCommandeRequest> lignes) {
        this.lignes = lignes;
    }
    
    // Validation manuelle
    public boolean isValid() {
        if (clientId == null || clientId <= 0) {
            return false;
        }
        if (lignes == null || lignes.isEmpty()) {
            return false;
        }
        for (LigneCommandeRequest ligne : lignes) {
            if (!ligne.isValid()) {
                return false;
            }
        }
        return true;
    }
    
    public String getValidationErrors() {
        StringBuilder errors = new StringBuilder();
        if (clientId == null || clientId <= 0) {
            errors.append("L'ID client est obligatoire. ");
        }
        if (lignes == null || lignes.isEmpty()) {
            errors.append("La commande doit contenir au moins un produit. ");
        } else {
            for (int i = 0; i < lignes.size(); i++) {
                String ligneError = lignes.get(i).getValidationErrors();
                if (!ligneError.isEmpty()) {
                    errors.append("Ligne ").append(i + 1).append(": ").append(ligneError).append(" ");
                }
            }
        }
        return errors.toString().trim();
    }
    
    @Override
    public String toString() {
        return "CommandeRequest{" +
                "clientId=" + clientId +
                ", adresseLivraison='" + adresseLivraison + '\'' +
                ", lignes=" + (lignes != null ? lignes.size() : 0) + " items" +
                '}';
    }
    
    
    public static class LigneCommandeRequest {
        private Long produitId;
        private Integer quantite;
        
        
        public LigneCommandeRequest() {
        }
        
        
        public LigneCommandeRequest(Long produitId, Integer quantite) {
            this.produitId = produitId;
            this.quantite = quantite;
        }
        
        
        public Long getProduitId() {
            return produitId;
        }
        
        public Integer getQuantite() {
            return quantite;
        }
        
      
        public void setProduitId(Long produitId) {
            this.produitId = produitId;
        }
        
        public void setQuantite(Integer quantite) {
            this.quantite = quantite;
        }
        
        
        public boolean isValid() {
            return produitId != null && produitId > 0 && 
                   quantite != null && quantite >= 1;
        }
        
        public String getValidationErrors() {
            StringBuilder errors = new StringBuilder();
            if (produitId == null || produitId <= 0) {
                errors.append("L'ID produit est obligatoire. ");
            }
            if (quantite == null) {
                errors.append("La quantité est obligatoire. ");
            } else if (quantite < 1) {
                errors.append("La quantité doit être au moins 1. ");
            }
            return errors.toString().trim();
        }
        
        @Override
        public String toString() {
            return "LigneCommandeRequest{" +
                    "produitId=" + produitId +
                    ", quantite=" + quantite +
                    '}';
        }
    }
}