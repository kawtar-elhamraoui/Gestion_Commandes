package com.exemple.commande.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "commandes")
public class Commande {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, name = "client_id")
    private Long clientId;
    
    @Column(nullable = false)
    private LocalDateTime dateCommande;
    
    @Column(nullable = false)
    private String statut; // EN_ATTENTE, CONFIRMEE, EXPEDIEE, LIVREE, ANNULEE
    
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal total;
    
    @Column(name = "adresse_livraison")
    private String adresseLivraison;
    
    @Column(name = "admin_id", nullable = false)
    private Long adminId;
    
    @OneToMany(mappedBy = "commande", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<LigneCommande> lignesCommande = new ArrayList<>();
    
    
    public Commande() {
        
    }
    
    public Commande(Long id, Long clientId, LocalDateTime dateCommande, String statut, 
                    BigDecimal total, String adresseLivraison, Long adminId, 
                    List<LigneCommande> lignesCommande) {
        this.id = id;
        this.clientId = clientId;
        this.dateCommande = dateCommande;
        this.statut = statut;
        this.total = total;
        this.adresseLivraison = adresseLivraison;
        this.adminId = adminId;
        this.lignesCommande = lignesCommande != null ? lignesCommande : new ArrayList<>();
    }
    
    @PrePersist
    protected void onCreate() {
        dateCommande = LocalDateTime.now();
        if (statut == null) {
            statut = "EN_ATTENTE";
        }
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
    
    public List<LigneCommande> getLignesCommande() {
        return lignesCommande;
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
    
    public void setLignesCommande(List<LigneCommande> lignesCommande) {
        this.lignesCommande = lignesCommande != null ? lignesCommande : new ArrayList<>();
    }
    
    public void addLigneCommande(LigneCommande ligne) {
        if (ligne != null) {
            if (this.lignesCommande == null) {
                this.lignesCommande = new ArrayList<>();
            }
            ligne.setCommande(this);
            this.lignesCommande.add(ligne);
        }
    }
    
    public void removeLigneCommande(LigneCommande ligne) {
        if (ligne != null && this.lignesCommande != null) {
            this.lignesCommande.remove(ligne);
            ligne.setCommande(null);
        }
    }
    
    @Override
    public String toString() {
        return "Commande{" +
                "id=" + id +
                ", clientId=" + clientId +
                ", dateCommande=" + dateCommande +
                ", statut='" + statut + '\'' +
                ", total=" + total +
                ", adresseLivraison='" + adresseLivraison + '\'' +
                ", adminId=" + adminId +
                ", lignesCommande=" + (lignesCommande != null ? lignesCommande.size() : 0) + " items" +
                '}';
    }
}