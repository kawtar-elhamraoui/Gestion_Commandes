package com.exemple.commande.repository;

import com.exemple.commande.model.Commande;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.time.LocalDateTime;

@Repository
public interface CommandeRepository extends JpaRepository<Commande, Long> {
    
    List<Commande> findByClientId(Long clientId);
    
    List<Commande> findByStatut(String statut);
    
    @Query("SELECT c FROM Commande c WHERE c.dateCommande >= :startDate AND c.dateCommande <= :endDate")
    List<Commande> findCommandesByDateRange(@Param("startDate") LocalDateTime startDate, 
                                           @Param("endDate") LocalDateTime endDate);
    
    
    List<Commande> findByAdminId(Long adminId);
    
    List<Commande> findByAdminIdAndStatut(Long adminId, String statut);
    
    @Query("SELECT c FROM Commande c WHERE c.adminId = :adminId AND c.dateCommande >= :startDate AND c.dateCommande <= :endDate")
    List<Commande> findCommandesByAdminIdAndDateRange(@Param("adminId") Long adminId,
                                                     @Param("startDate") LocalDateTime startDate, 
                                                     @Param("endDate") LocalDateTime endDate);
    
   
}