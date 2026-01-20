package com.exemple.produit.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "produits")
public class Produit {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private String nom;
    
    @Column(columnDefinition = "TEXT")
    private String description;
    
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal prix;
    
    @Column(name = "quantite_stock", nullable = false)
    private Integer quantiteStock;
    
    private String categorie;
    
    @Column(name = "image_url")
    private String imageUrl;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    
    @Column(name = "admin_id", nullable = false)
    private Long adminId;
    
    @Transient
    private String adminNom; 
    
    
    public Produit() {
    }
    
    
    public Long getId() {
        return id;
    }
    
    public String getNom() {
        return nom;
    }
    
    public String getDescription() {
        return description;
    }
    
    public BigDecimal getPrix() {
        return prix;
    }
    
    public Integer getQuantiteStock() {
        return quantiteStock;
    }
    
    public String getCategorie() {
        return categorie;
    }
    
    public String getImageUrl() {
        return imageUrl;
    }
    
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
    
    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
    
    
    public Long getAdminId() {
        return adminId;
    }
    
    public String getAdminNom() {
        return adminNom;
    }
    
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public void setNom(String nom) {
        this.nom = nom;
    }
    
    public void setDescription(String description) {
        this.description = description;
    }
    
    public void setPrix(BigDecimal prix) {
        this.prix = prix;
    }
    
    public void setQuantiteStock(Integer quantiteStock) {
        this.quantiteStock = quantiteStock;
    }
    
    public void setCategorie(String categorie) {
        this.categorie = categorie;
    }
    
    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }
    
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
    
    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
    
    
    public void setAdminId(Long adminId) {
        this.adminId = adminId;
    }
    
    public void setAdminNom(String adminNom) {
        this.adminNom = adminNom;
    }
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }
    
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
    
    
    @Override
    public String toString() {
        return "Produit{" +
                "id=" + id +
                ", nom='" + nom + '\'' +
                ", description='" + description + '\'' +
                ", prix=" + prix +
                ", quantiteStock=" + quantiteStock +
                ", categorie='" + categorie + '\'' +
                ", imageUrl='" + imageUrl + '\'' +
                ", createdAt=" + createdAt +
                ", updatedAt=" + updatedAt +
                ", adminId=" + adminId +
                ", adminNom='" + adminNom + '\'' +
                '}';
    }
    
    
    public boolean estEnStock() {
        return quantiteStock != null && quantiteStock > 0;
    }
    
    public boolean stockSuffisant(int quantiteDemandee) {
        return quantiteStock != null && quantiteStock >= quantiteDemandee;
    }
}