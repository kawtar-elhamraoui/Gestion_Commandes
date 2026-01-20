package com.exemple.commande.model;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "lignes_commande")
public class LigneCommande {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne
    @JoinColumn(name = "commande_id", nullable = false)
    private Commande commande;
    
    @Column(nullable = false, name = "produit_id")
    private Long produitId;
    
    @Column(nullable = false)
    private Integer quantite;
    
    @Column(nullable = false, name = "prix_unitaire", precision = 10, scale = 2)
    private BigDecimal prixUnitaire;
    
    @Column(nullable = false, name = "sous_total", precision = 10, scale = 2)
    private BigDecimal sousTotal;
    
    
    public LigneCommande() {
        
    }
    
    public LigneCommande(Long id, Commande commande, Long produitId, Integer quantite, 
                         BigDecimal prixUnitaire, BigDecimal sousTotal) {
        this.id = id;
        this.commande = commande;
        this.produitId = produitId;
        this.quantite = quantite;
        this.prixUnitaire = prixUnitaire;
        this.sousTotal = sousTotal;
    }
    
    
    public Long getId() {
        return id;
    }
    
    public Commande getCommande() {
        return commande;
    }
    
    public Long getProduitId() {
        return produitId;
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
    
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public void setCommande(Commande commande) {
        this.commande = commande;
    }
    
    public void setProduitId(Long produitId) {
        this.produitId = produitId;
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
    
    
    public BigDecimal calculerSousTotal() {
        if (prixUnitaire != null && quantite != null) {
            return prixUnitaire.multiply(BigDecimal.valueOf(quantite));
        }
        return BigDecimal.ZERO;
    }
    
    @Override
    public String toString() {
        return "LigneCommande{" +
                "id=" + id +
                ", produitId=" + produitId +
                ", quantite=" + quantite +
                ", prixUnitaire=" + prixUnitaire +
                ", sousTotal=" + sousTotal +
                '}';
    }
}