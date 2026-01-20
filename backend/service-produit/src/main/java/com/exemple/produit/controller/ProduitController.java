package com.exemple.produit.controller;

import com.exemple.produit.dto.ProduitRequest;
import com.exemple.produit.dto.ProduitResponse;
import com.exemple.produit.model.Produit;
import com.exemple.produit.service.ProduitService;
import com.exemple.produit.repository.ProduitRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/produits")
public class ProduitController {
    
    @Autowired
    private ProduitService produitService;
    
   
    @Autowired
    private ProduitRepository produitRepository;
    
    
    @GetMapping
    public List<ProduitResponse> getAllProduits() {
        return produitService.getAllProduits();
    }
    
    @GetMapping("/disponibles")
    public List<ProduitResponse> getProduitsDisponibles() {
        return produitService.getProduitsDisponibles();
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<ProduitResponse> getProduitById(@PathVariable Long id) {
        return produitService.getProduitById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @GetMapping("/categorie/{categorie}")
    public List<ProduitResponse> getProduitsByCategorie(@PathVariable String categorie) {
        return produitService.getProduitsByCategorie(categorie);
    }
    
    @GetMapping("/recherche")
    public List<ProduitResponse> searchProduits(@RequestParam String nom) {
        return produitService.searchProduits(nom);
    }
    
    // ========== ENDPOINTS PAR ADMIN ==========
    @GetMapping("/admin/{adminId}")
    public List<ProduitResponse> getProduitsByAdmin(@PathVariable Long adminId) {
        return produitService.getAllProduitsByAdmin(adminId);
    }
    
    @GetMapping("/admin/{adminId}/disponibles")
    public List<ProduitResponse> getProduitsDisponiblesByAdmin(@PathVariable Long adminId) {
        return produitService.getProduitsDisponiblesByAdmin(adminId);
    }
    
    @GetMapping("/admin/{adminId}/categorie/{categorie}")
    public List<ProduitResponse> getProduitsByCategorieByAdmin(
            @PathVariable Long adminId,
            @PathVariable String categorie) {
        return produitService.getProduitsByCategorieByAdmin(adminId, categorie);
    }
    
    @GetMapping("/admin/{adminId}/recherche")
    public List<ProduitResponse> searchProduitsByAdmin(
            @PathVariable Long adminId,
            @RequestParam String nom) {
        return produitService.searchProduitsByAdmin(adminId, nom);
    }
    
    // ========== ENDPOINTS ADMIN (Gestion) ==========
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProduitResponse createProduit(@Valid @RequestBody ProduitRequest request) {
        return produitService.createProduit(request);
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<ProduitResponse> updateProduit(
            @PathVariable Long id, 
            @Valid @RequestBody ProduitRequest request) {
        try {
            return produitService.updateProduit(id, request)
                    .map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(null);
        }
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProduit(
            @PathVariable Long id,
            @RequestParam Long adminId) {
        try {
            produitService.deleteProduit(id, adminId);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
    }
    
    // Pour service-commande - décrémenter le stock
    @PutMapping("/{id}/decrementer-stock")
    public ResponseEntity<Boolean> decrementerStock(
            @PathVariable Long id, 
            @RequestParam Integer quantite) {
        boolean success = produitService.decrementerStock(id, quantite);
        return success ? ResponseEntity.ok(true) : ResponseEntity.badRequest().build();
    }
    
    // Endpoint de test
    @GetMapping("/test")
    public String test() {
        return "Service Produit fonctionne!";
    }

    // Ajoutez ce endpoint dans ProduitController
    @PostMapping("/emergency-create")
    public ResponseEntity<Map<String, Object>> emergencyCreate(
            @RequestBody Map<String, Object> request) {
        
        try {
            System.out.println("=== EMERGENCY CREATE ===");
            System.out.println("Request: " + request);
            
            // Extraire valeurs
            String nom = (String) request.get("nom");
            Object prixObj = request.get("prix");
            Object quantiteObj = request.get("quantiteStock");
            Object adminIdObj = request.get("adminId");
            
            // Valeurs par défaut
            BigDecimal prix = BigDecimal.ZERO;
            Integer quantite = 0;
            Long adminId = 1L;
            
            // Convertir
            if (prixObj != null) {
                prix = new BigDecimal(prixObj.toString());
            }
            if (quantiteObj != null) {
                quantite = Integer.parseInt(quantiteObj.toString());
            }
            if (adminIdObj != null) {
                adminId = Long.parseLong(adminIdObj.toString());
            }
            
            System.out.println("Création: " + nom + " pour admin " + adminId);
            
            // Créer produit
            Produit produit = new Produit();
            produit.setNom(nom);
            produit.setPrix(prix);
            produit.setQuantiteStock(quantite);
            produit.setCategorie("Emergency");
            produit.setAdminId(adminId);
            
            Produit saved = produitRepository.save(produit);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("id", saved.getId());
            response.put("adminId", saved.getAdminId());
            response.put("message", "Produit créé avec succès");
            
            System.out.println("SUCCÈS: Produit ID=" + saved.getId() + " pour admin=" + adminId);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            System.err.println("ERREUR emergencyCreate: " + e.getMessage());
            e.printStackTrace();
            
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    @PutMapping("/{produitId}/restaurer-stock")
    public ResponseEntity<?> restaurerStock(
            @PathVariable Long produitId,
            @RequestParam Integer quantite,
            @RequestParam(required = false) Long commandeId) {
        
        try {
            boolean success = produitService.restaurerStockPourAnnulation(produitId, quantite, commandeId);
            
            Map<String, Object> response = new HashMap<>();
            if (success) {
                response.put("success", true);
                response.put("message", "Stock restauré avec succès");
                response.put("produitId", produitId);
                response.put("quantiteRestauree", quantite);
                return ResponseEntity.ok(response);
            } else {
                response.put("success", false);
                response.put("message", "Produit non trouvé ou erreur de restauration");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }
            
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", "Erreur lors de la restauration du stock: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }
}