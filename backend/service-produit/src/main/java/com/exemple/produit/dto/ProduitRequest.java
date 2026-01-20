package com.exemple.produit.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public class ProduitRequest {
    
    @NotBlank(message = "Le nom est obligatoire")
    private String nom;
    
    private String description;
    
    @NotNull(message = "Le prix est obligatoire")
    @Min(value = 0, message = "Le prix doit être positif")
    private BigDecimal prix;
    
    @NotNull(message = "La quantité est obligatoire")
    @Min(value = 0, message = "La quantité doit être positive")
    private Integer quantiteStock;
    
    private String categorie;
    private String imageUrl;
    
    
    private Long adminId = 1L; 

    
    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    
    public BigDecimal getPrix() { return prix; }
    public void setPrix(BigDecimal prix) { this.prix = prix; }
    
    public Integer getQuantiteStock() { return quantiteStock; }
    public void setQuantiteStock(Integer quantiteStock) { this.quantiteStock = quantiteStock; }
    
    public String getCategorie() { return categorie; }
    public void setCategorie(String categorie) { this.categorie = categorie; }
    
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    
    
    public Long getAdminId() {
        return (adminId != null && adminId > 0) ? adminId : 1L;
    }
    
    
    public void setAdminId(Long adminId) {
        this.adminId = (adminId != null && adminId > 0) ? adminId : 1L;
    }
}