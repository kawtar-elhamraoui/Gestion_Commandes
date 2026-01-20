package com.exemple.commande.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class CommandeResponse {
    private Long id;
    private Long clientId;
    private LocalDateTime dateCommande;
    private String statut;
    private BigDecimal total;
    private String adresseLivraison;
    private Long adminId; // Ajout de l'ID admin
    private List<LigneCommandeResponse> lignes;
    
    
    public CommandeResponse() {
    }
    
    
    public CommandeResponse(Long id, Long clientId, LocalDateTime dateCommande, String statut, 
                           BigDecimal total, String adresseLivraison, Long adminId, 
                           List<LigneCommandeResponse> lignes) {
        this.id = id;
        this.clientId = clientId;
        this.dateCommande = dateCommande;
        this.statut = statut;
        this.total = total;
        this.adresseLivraison = adresseLivraison;
        this.adminId = adminId;
        this.lignes = lignes;
    }
    
    
    public Long getId() {
        return id;
    }
    
    public Long getClientId() {
        return clientId;
    }
    
    public LocalDateTime getDateCommande() {
        return dateCommande;
    }
    
    public String getStatut() {
        return statut;
    }
    
    public BigDecimal getTotal() {
        return total;
    }
    
    public String getAdresseLivraison() {
        return adresseLivraison;
    }
    
    public Long getAdminId() {
        return adminId;
    }
    
    public List<LigneCommandeResponse> getLignes() {
        return lignes;
    }
    
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public void setClientId(Long clientId) {
        this.clientId = clientId;
    }
    
    public void setDateCommande(LocalDateTime dateCommande) {
        this.dateCommande = dateCommande;
    }
    
    public void setStatut(String statut) {
        this.statut = statut;
    }
    
    public void setTotal(BigDecimal total) {
        this.total = total;
    }
    
    public void setAdresseLivraison(String adresseLivraison) {
        this.adresseLivraison = adresseLivraison;
    }
    
    public void setAdminId(Long adminId) {
        this.adminId = adminId;
    }
    
    public void setLignes(List<LigneCommandeResponse> lignes) {
        this.lignes = lignes;
    }
    
    
    public void addLigneCommande(LigneCommandeResponse ligne) {
        if (ligne != null) {
            if (this.lignes == null) {
                this.lignes = new java.util.ArrayList<>();
            }
            this.lignes.add(ligne);
        }
    }
    
    public void removeLigneCommande(LigneCommandeResponse ligne) {
        if (ligne != null && this.lignes != null) {
            this.lignes.remove(ligne);
        }
    }
    
    @Override
    public String toString() {
        return "CommandeResponse{" +
                "id=" + id +
                ", clientId=" + clientId +
                ", dateCommande=" + dateCommande +
                ", statut='" + statut + '\'' +
                ", total=" + total +
                ", adresseLivraison='" + adresseLivraison + '\'' +
                ", adminId=" + adminId +
                ", lignes=" + (lignes != null ? lignes.size() : 0) + " items" +
                '}';
    }
    
    
    public static class LigneCommandeResponse {
        private Long produitId;
        private String nomProduit;
        private Integer quantite;
        private BigDecimal prixUnitaire;
        private BigDecimal sousTotal;
        private Long adminId; 
        
        
        public LigneCommandeResponse() {
        }
        
        
        public LigneCommandeResponse(Long produitId, String nomProduit, Integer quantite, 
                                    BigDecimal prixUnitaire, BigDecimal sousTotal, Long adminId) {
            this.produitId = produitId;
            this.nomProduit = nomProduit;
            this.quantite = quantite;
            this.prixUnitaire = prixUnitaire;
            this.sousTotal = sousTotal;
            this.adminId = adminId;
        }
        
        
        public Long getProduitId() {
            return produitId;
        }
        
        public String getNomProduit() {
            return nomProduit;
        }
        
        public Integer getQuantite() {
            return quantite;
        }
        
        public BigDecimal getPrixUnitaire() {
            return prixUnitaire;
        }
        
        public BigDecimal getSousTotal() {
            return sousTotal;
        }
        
        public Long getAdminId() {
            return adminId;
        }
        
       
        public void setProduitId(Long produitId) {
            this.produitId = produitId;
        }
        
        public void setNomProduit(String nomProduit) {
            this.nomProduit = nomProduit;
        }
        
        public void setQuantite(Integer quantite) {
            this.quantite = quantite;
        }
        
        public void setPrixUnitaire(BigDecimal prixUnitaire) {
            this.prixUnitaire = prixUnitaire;
        }
        
        public void setSousTotal(BigDecimal sousTotal) {
            this.sousTotal = sousTotal;
        }
        
        public void setAdminId(Long adminId) {
            this.adminId = adminId;
        }
        
        
        public void calculerSousTotal() {
            if (prixUnitaire != null && quantite != null) {
                this.sousTotal = prixUnitaire.multiply(BigDecimal.valueOf(quantite));
            }
        }
        
        @Override
        public String toString() {
            return "LigneCommandeResponse{" +
                    "produitId=" + produitId +
                    ", nomProduit='" + nomProduit + '\'' +
                    ", quantite=" + quantite +
                    ", prixUnitaire=" + prixUnitaire +
                    ", sousTotal=" + sousTotal +
                    ", adminId=" + adminId +
                    '}';
        }
    }
}