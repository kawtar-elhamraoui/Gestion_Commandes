package com.exemple.produit.repository;

import com.exemple.produit.model.Produit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Repository
public interface ProduitRepository extends JpaRepository<Produit, Long> {
    
    List<Produit> findByCategorie(String categorie);
    
    List<Produit> findByNomContainingIgnoreCase(String nom);
    
   
    List<Produit> findByAdminId(Long adminId);
    
    List<Produit> findByAdminIdAndCategorie(Long adminId, String categorie);
    
    List<Produit> findByAdminIdAndNomContainingIgnoreCase(Long adminId, String nom);
    
    
    @Query("SELECT p FROM Produit p WHERE p.quantiteStock > 0 AND p.adminId = :adminId ORDER BY p.createdAt DESC")
    List<Produit> findProduitsDisponiblesByAdmin(@Param("adminId") Long adminId);
    
    @Transactional
    @Modifying
    @Query("UPDATE Produit p SET p.quantiteStock = p.quantiteStock - :quantite WHERE p.id = :produitId AND p.quantiteStock >= :quantite")
    int decrementerStock(@Param("produitId") Long produitId, @Param("quantite") Integer quantite);
    
    @Query("SELECT p FROM Produit p WHERE p.quantiteStock > 0 ORDER BY p.createdAt DESC")
    List<Produit> findProduitsDisponibles();
}