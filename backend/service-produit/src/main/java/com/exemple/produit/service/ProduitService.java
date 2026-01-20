package com.exemple.produit.service;

import com.exemple.produit.dto.ClientInfo;
import com.exemple.produit.dto.ProduitRequest;
import com.exemple.produit.dto.ProduitResponse;
import com.exemple.produit.model.Produit;
import com.exemple.produit.repository.ProduitRepository;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class ProduitService {
    
    @Autowired
    private ProduitRepository produitRepository;
    
    @Autowired
    private ClientServiceClient clientServiceClient; 
    
    // Méthodes PUBLIC (pour tous)
    public List<ProduitResponse> getAllProduits() {
        List<Produit> produits = produitRepository.findAll();
        return enrichirProduits(produits);
    }
    
    public List<ProduitResponse> getProduitsDisponibles() {
        List<Produit> produits = produitRepository.findProduitsDisponibles();
        return enrichirProduits(produits);
    }
    
    // CHANGEMENT: Méthodes pour un admin spécifique
    public List<ProduitResponse> getAllProduitsByAdmin(Long adminId) {
        List<Produit> produits = produitRepository.findByAdminId(adminId);
        return enrichirProduits(produits);
    }
    
    public List<ProduitResponse> getProduitsDisponiblesByAdmin(Long adminId) {
        List<Produit> produits = produitRepository.findProduitsDisponiblesByAdmin(adminId);
        return enrichirProduits(produits);
    }
    
    public List<ProduitResponse> getProduitsByCategorieByAdmin(Long adminId, String categorie) {
        List<Produit> produits = produitRepository.findByAdminIdAndCategorie(adminId, categorie);
        return enrichirProduits(produits);
    }
    
    public List<ProduitResponse> searchProduitsByAdmin(Long adminId, String nom) {
        List<Produit> produits = produitRepository.findByAdminIdAndNomContainingIgnoreCase(adminId, nom);
        return enrichirProduits(produits);
    }
    
    public Optional<ProduitResponse> getProduitById(Long id) {
        return produitRepository.findById(id)
                .map(this::convertToResponse)
                .map(this::enrichirProduit);
    }
    
    // CHANGEMENT: Vérifier que l'admin existe via le service-client
   // ProduitService.java - MODIFIEZ COMPLÈTEMENT
@Transactional
public ProduitResponse createProduit(ProduitRequest request) {
    
    // 1. Récupérer adminId avec valeur par défaut
    Long adminId = request.getAdminId();
    if (adminId == null || adminId <= 0) {
        adminId = 1L;
        System.out.println("DEBUG: adminId invalide, utilisation par défaut: " + adminId);
    }
    
    System.out.println("DEBUG: Création produit pour adminId = " + adminId);
    
    
    // 3. Créer le produit
    Produit produit = new Produit();
    produit.setNom(request.getNom());
    produit.setDescription(request.getDescription());
    produit.setPrix(request.getPrix());
    produit.setQuantiteStock(request.getQuantiteStock());
    produit.setCategorie(request.getCategorie());
    produit.setImageUrl(request.getImageUrl());
    produit.setAdminId(adminId);
    
    System.out.println("DEBUG: Produit prêt à sauvegarder");
    
    Produit savedProduit = produitRepository.save(produit);
    
    System.out.println("SUCCÈS: Produit ID=" + savedProduit.getId() + 
                      " créé pour adminId=" + savedProduit.getAdminId());
    
    // 4. Retourner la réponse directement
    return convertToResponseDirect(savedProduit);
}

// Ajoutez cette méthode pour éviter enrichirProduit
private ProduitResponse convertToResponseDirect(Produit produit) {
    ProduitResponse response = new ProduitResponse();
    response.setId(produit.getId());
    response.setNom(produit.getNom());
    response.setDescription(produit.getDescription());
    response.setPrix(produit.getPrix());
    response.setQuantiteStock(produit.getQuantiteStock());
    response.setCategorie(produit.getCategorie());
    response.setImageUrl(produit.getImageUrl());
    response.setCreatedAt(produit.getCreatedAt());
    response.setUpdatedAt(produit.getUpdatedAt());
    response.setAdminId(produit.getAdminId());
    response.setAdminNom("Admin " + produit.getAdminId()); // Direct, pas d'appel API
    return response;
}


    
    @Transactional
    public Optional<ProduitResponse> updateProduit(Long id, ProduitRequest request) {
        return produitRepository.findById(id)
                .map(produit -> {
                    // Vérifier que l'admin a le droit de modifier ce produit
                    if (!produit.getAdminId().equals(request.getAdminId())) {
                        throw new RuntimeException("Vous n'êtes pas autorisé à modifier ce produit");
                    }
                    
                    produit.setNom(request.getNom());
                    produit.setDescription(request.getDescription());
                    produit.setPrix(request.getPrix());
                    produit.setQuantiteStock(request.getQuantiteStock());
                    produit.setCategorie(request.getCategorie());
                    produit.setImageUrl(request.getImageUrl());
                    
                    // Mettre à jour l'admin si nécessaire
                    if (!produit.getAdminId().equals(request.getAdminId())) {
                        ClientInfo newAdmin = clientServiceClient.getClientById(request.getAdminId())
                                .orElseThrow(() -> new RuntimeException("Admin non trouvé"));
                        produit.setAdminId(newAdmin.getId());
                        produit.setAdminNom(newAdmin.getNom());
                    }
                    
                    return produitRepository.save(produit);
                })
                .map(this::convertToResponse)
                .map(this::enrichirProduit);
    }
    
    public void deleteProduit(Long id, Long adminId) {
        Produit produit = produitRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Produit non trouvé"));
        
        // Vérifier que l'admin a le droit de supprimer ce produit
        if (!produit.getAdminId().equals(adminId)) {
            throw new RuntimeException("Vous n'êtes pas autorisé à supprimer ce produit");
        }
        
        produitRepository.deleteById(id);
    }
    
    public List<ProduitResponse> getProduitsByCategorie(String categorie) {
        List<Produit> produits = produitRepository.findByCategorie(categorie);
        return enrichirProduits(produits);
    }
    
    public List<ProduitResponse> searchProduits(String nom) {
        List<Produit> produits = produitRepository.findByNomContainingIgnoreCase(nom);
        return enrichirProduits(produits);
    }
    
    @Transactional
    public boolean decrementerStock(Long produitId, Integer quantite) {
        int updated = produitRepository.decrementerStock(produitId, quantite);
        return updated > 0;
    }
    
    // CHANGEMENT: Méthode pour enrichir les produits avec les infos admin
    private List<ProduitResponse> enrichirProduits(List<Produit> produits) {
        return produits.stream()
                .map(this::convertToResponse)
                .map(this::enrichirProduit)
                .collect(Collectors.toList());
    }
    
    // CHANGEMENT: Méthode pour enrichir un produit avec les infos admin
    private ProduitResponse enrichirProduit(ProduitResponse response) {
        // Récupérer les infos de l'admin via le service-client
        ClientInfo adminInfo = clientServiceClient.getClientById(response.getAdminId())
                .orElse(null);
        
        if (adminInfo != null) {
            response.setAdminNom(adminInfo.getNom());
        }
        
        return response;
    }
    
    // CHANGEMENT: Méthode convertToResponse sans les infos admin
    private ProduitResponse convertToResponse(Produit produit) {
        ProduitResponse response = new ProduitResponse();
        response.setId(produit.getId());
        response.setNom(produit.getNom());
        response.setDescription(produit.getDescription());
        response.setPrix(produit.getPrix());
        response.setQuantiteStock(produit.getQuantiteStock());
        response.setCategorie(produit.getCategorie());
        response.setImageUrl(produit.getImageUrl());
        response.setCreatedAt(produit.getCreatedAt());
        response.setUpdatedAt(produit.getUpdatedAt());
        response.setAdminId(produit.getAdminId());
        response.setAdminNom(produit.getAdminNom());
        return response;
    }
    @Transactional
    public boolean restaurerStock(Long produitId, Integer quantite) {
        Optional<Produit> produitOpt = produitRepository.findById(produitId);
        
        if (produitOpt.isPresent()) {
            Produit produit = produitOpt.get();
            int nouveauStock = produit.getQuantiteStock() + quantite;
            produit.setQuantiteStock(nouveauStock);
            produitRepository.save(produit);
            
            System.out.println("✅ Stock restauré pour produit ID: " + produitId + 
                             ", ancien: " + (nouveauStock - quantite) + 
                             ", nouveau: " + nouveauStock);
            return true;
        }
        
        System.out.println("❌ Produit non trouvé pour restauration: " + produitId);
        return false;
    }
    
    @Transactional
public boolean restaurerStockPourAnnulation(Long produitId, Integer quantite, Long commandeId) {
    System.out.println("=== DÉBUT RESTAURATION STOCK ===");
    System.out.println("Commande ID: " + commandeId);
    System.out.println("Produit ID: " + produitId);
    System.out.println("Quantité à restaurer: " + quantite);
    
    Optional<Produit> produitOpt = produitRepository.findById(produitId);
    
    if (!produitOpt.isPresent()) {
        System.out.println("❌ Produit non trouvé: " + produitId);
        return false;
    }
    
    Produit produit = produitOpt.get();
    int ancienStock = produit.getQuantiteStock();
    int nouveauStock = ancienStock + quantite;
    
    System.out.println("Ancien stock: " + ancienStock);
    System.out.println("Nouveau stock: " + nouveauStock);
    
    // Mettre à jour directement avec le repository
    produit.setQuantiteStock(nouveauStock);
    Produit savedProduit = produitRepository.save(produit);
    
    // Vérifier que la sauvegarde a fonctionné
    if (savedProduit.getQuantiteStock() == nouveauStock) {
        System.out.println("✅ Stock mis à jour avec succès");
        System.out.println("Produit sauvegardé: " + savedProduit.getId() + 
                          ", stock: " + savedProduit.getQuantiteStock());
        return true;
    } else {
        System.out.println("❌ Échec mise à jour stock");
        return false;
    }
}
}