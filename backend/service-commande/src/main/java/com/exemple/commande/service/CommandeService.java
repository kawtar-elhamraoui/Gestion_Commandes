package com.exemple.commande.service;

import com.exemple.commande.dto.CommandeRequest;
import com.exemple.commande.dto.CommandeResponse;
import com.exemple.commande.model.Commande;
import com.exemple.commande.model.LigneCommande;
import com.exemple.commande.repository.CommandeRepository;
import com.fasterxml.jackson.annotation.JsonProperty;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.client.circuitbreaker.CircuitBreaker;
import org.springframework.cloud.client.circuitbreaker.CircuitBreakerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.TimeoutException;
import java.util.stream.Collectors;

@Service
public class CommandeService {
    
    private static final Logger logger = LoggerFactory.getLogger(CommandeService.class);
    
    @Autowired
    private CommandeRepository commandeRepository;
    
    @Autowired
    private RestTemplate restTemplate;
    
    @Autowired
    private CircuitBreakerFactory circuitBreakerFactory;
    
    @Autowired
    private RabbitTemplate rabbitTemplate;
    
    @Value("${service.client.url:http://localhost:8082}")
    private String clientServiceUrl;
    
    @Value("${service.produit.url:http://localhost:8083}")
    private String produitServiceUrl;

    @Transactional
    public Map<String, Object> annulerCommandeParClient(Long commandeId) {
        Map<String, Object> result = new HashMap<>();
        
        try {
            // Récupérer la commande
            Commande commande = commandeRepository.findById(commandeId)
                    .orElseThrow(() -> new RuntimeException("Commande non trouvée avec l'ID: " + commandeId));
            
            //  Vérifier que la commande est en attente
            if (!"EN_ATTENTE".equals(commande.getStatut())) {
                result.put("success", false);
                result.put("message", "Seules les commandes en attente peuvent être annulées par le client");
                return result;
            }
            
            
            String ancienStatut = commande.getStatut();
            
           
            commande.setStatut("ANNULEE");
            commandeRepository.save(commande);
            
            
            restaurerStocksViaRabbitMQ(commande);
            
           
            envoyerEvenementAnnulationClient(commande, ancienStatut);
            
            result.put("success", true);
            result.put("message", "Commande annulée avec succès");
            result.put("commandeId", commande.getId());
            result.put("statut", commande.getStatut());
            
            logger.info("✅ Commande {} annulée par le client", commandeId);
            
        } catch (Exception e) {
            logger.error("❌ Erreur lors de l'annulation client: {}", e.getMessage(), e);
            result.put("success", false);
            result.put("message", "Erreur lors de l'annulation: " + e.getMessage());
        }
        
        return result;
    }
    
    private void restaurerStocksViaRabbitMQ(Commande commande) {
        if (commande.getLignesCommande() != null) {
            for (LigneCommande ligne : commande.getLignesCommande()) {
                Map<String, Object> stockEvent = new HashMap<>();
                stockEvent.put("eventId", UUID.randomUUID().toString());
                stockEvent.put("eventType", "STOCK_RESTAURATION");
                stockEvent.put("produitId", ligne.getProduitId());
                stockEvent.put("quantite", ligne.getQuantite());
                stockEvent.put("commandeId", commande.getId());
                stockEvent.put("raison", "ANNULATION_CLIENT");
                stockEvent.put("timestamp", LocalDateTime.now().toString());
                stockEvent.put("sourceService", "service-commande");
                
                rabbitTemplate.convertAndSend("commande.exchange", "stock.restaurer", stockEvent);
                logger.debug("📤 Événement stock.restaurer envoyé pour produit: {}", ligne.getProduitId());
            }
        }
    }
    
    private void envoyerEvenementAnnulationClient(Commande commande, String ancienStatut) {
        try {
            Map<String, Object> event = new HashMap<>();
            event.put("eventId", UUID.randomUUID().toString());
            event.put("eventType", "COMMANDE_ANNULEE_CLIENT");
            event.put("commandeId", commande.getId());
            event.put("clientId", commande.getClientId());
            event.put("ancienStatut", ancienStatut);
            event.put("nouveauStatut", commande.getStatut());
            event.put("total", commande.getTotal());
            event.put("timestamp", LocalDateTime.now().toString());
            event.put("message", "Commande annulée par le client avant confirmation admin");
            event.put("sourceService", "service-commande");
            
            rabbitTemplate.convertAndSend("commande.exchange", "commande.annulation.client", event);
            
            
            Map<String, Object> notification = new HashMap<>(event);
            notification.put("eventType", "NOTIFICATION_ANNULEE_CLIENT");
            rabbitTemplate.convertAndSend("commande.exchange", "commande.notification.client", notification);
            
            
            Map<String, Object> logEvent = new HashMap<>();
            logEvent.put("eventId", UUID.randomUUID().toString());
            logEvent.put("eventType", "LOG_COMMANDE_ANNULEE");
            logEvent.put("commandeId", commande.getId());
            logEvent.put("action", "ANNULATION_CLIENT");
            logEvent.put("timestamp", LocalDateTime.now().toString());
            logEvent.put("service", "service-commande");
            logEvent.put("niveau", "INFO");
            logEvent.put("message", String.format("Commande %s annulée par le client", commande.getId()));
            rabbitTemplate.convertAndSend("broadcast.exchange", "", logEvent);
            
            logger.info("📤 Événements annulation envoyés pour commande: {}", commande.getId());
            
        } catch (Exception e) {
            logger.error("❌ Erreur envoi événement annulation: {}", e.getMessage());
        }
    }
    
    
    @Transactional
    public CommandeResponse creerCommande(CommandeRequest request) {
        logger.info("=== DÉBUT création commande ===");
        
        validateCommandeRequest(request);
        
        boolean clientExiste = verifierClientAvecCircuitBreaker(request.getClientId());
        if (!clientExiste) {
            logger.error("Impossible de vérifier le client - Service client indisponible");
            throw new RuntimeException("Service client temporairement indisponible. Veuillez réessayer plus tard.");
        }
        
        logger.info("✓ Client vérifié avec succès");
        
        List<ProduitInfo> produitsValides = validerProduitsAvecCircuitBreaker(request.getLignes());
        
        CommandeResponse response = creerCommandeEtStocker(request, produitsValides);
        
        logger.info("=== FIN création commande - Succès ===");
        return response;
    }
    
    private CommandeResponse creerCommandeEtStocker(CommandeRequest request, List<ProduitInfo> produitsValides) {
        BigDecimal total = BigDecimal.ZERO;
        List<LigneCommande> lignes = new ArrayList<>();
        Map<Long, Integer> adminProduitCount = new HashMap<>();
        
        for (int i = 0; i < produitsValides.size(); i++) {
            ProduitInfo produitInfo = produitsValides.get(i);
            CommandeRequest.LigneCommandeRequest ligneRequest = request.getLignes().get(i);
            
            Long produitAdminId = produitInfo.getAdminId() != null ? produitInfo.getAdminId() : 0L;
            adminProduitCount.put(produitAdminId, 
                adminProduitCount.getOrDefault(produitAdminId, 0) + 1);
            
            LigneCommande ligne = new LigneCommande();
            ligne.setProduitId(produitInfo.getId());
            ligne.setQuantite(ligneRequest.getQuantite());
            ligne.setPrixUnitaire(produitInfo.getPrix());
            
            BigDecimal sousTotal = produitInfo.getPrix().multiply(BigDecimal.valueOf(ligneRequest.getQuantite()));
            ligne.setSousTotal(sousTotal);
            
            lignes.add(ligne);
            total = total.add(sousTotal);
        }
        
        Long adminIdPrincipal = adminProduitCount.entrySet().stream()
                .max(Map.Entry.comparingByValue())
                .map(Map.Entry::getKey)
                .orElse(0L);
        
        Commande commande = new Commande();
        commande.setClientId(request.getClientId());
        commande.setDateCommande(LocalDateTime.now());
        commande.setStatut("EN_ATTENTE");
        commande.setTotal(total);
        commande.setAdresseLivraison(request.getAdresseLivraison());
        commande.setAdminId(adminIdPrincipal);
        
        Commande savedCommande = commandeRepository.save(commande);
        logger.info("✓ Commande créée en base avec ID: {} pour admin: {}", 
            savedCommande.getId(), adminIdPrincipal);
        
        envoyerEvenementsCommande(savedCommande, produitsValides);
        
        for (LigneCommande ligne : lignes) {
            ligne.setCommande(savedCommande);
        }
        savedCommande.setLignesCommande(lignes);
        commandeRepository.save(savedCommande);
        
        for (ProduitInfo produitInfo : produitsValides) {
            boolean stockMisAJour = decrementerStockAvecCircuitBreaker(
                produitInfo.getId(), 
                produitInfo.getQuantiteDemandee()
            );
            
            if (!stockMisAJour) {
                logger.error("❌ Échec décrémentation stock pour produit ID: {}", produitInfo.getId());
                throw new RuntimeException("Erreur lors de la mise à jour du stock pour le produit: " + produitInfo.getId());
            }
        }
        
        return convertToResponse(savedCommande);
    }
    
    private void envoyerEvenementsCommande(Commande commande, List<ProduitInfo> produits) {
        try {
            envoyerEvenementCommandeCreee(commande);
            
            for (ProduitInfo produit : produits) {
                envoyerEvenementStock(
                    produit.getId(),
                    produit.getQuantiteStock(),
                    produit.getQuantiteStock() - produit.getQuantiteDemandee(),
                    commande.getId(),
                    "DECREMENT"
                );
            }
            
            envoyerEvenementNotification(commande);
            envoyerEvenementLog(commande, "CREEE");
            
            logger.info("✅ {} événements RabbitMQ envoyés pour commande {}", 
                produits.size() + 3, commande.getId());
                
        } catch (Exception e) {
            logger.error("❌ Erreur lors de l'envoi des événements RabbitMQ: {}", e.getMessage());
        }
    }
    
    private void envoyerEvenementCommandeCreee(Commande commande) {
        Map<String, Object> event = new HashMap<>();
        event.put("eventId", UUID.randomUUID().toString());
        event.put("eventType", "COMMANDE_CREEE");
        event.put("commandeId", commande.getId());
        event.put("clientId", commande.getClientId());
        event.put("adminId", commande.getAdminId());
        event.put("statut", commande.getStatut());
        event.put("total", commande.getTotal());
        event.put("dateCommande", commande.getDateCommande().toString());
        event.put("timestamp", LocalDateTime.now().toString());
        event.put("sourceService", "service-commande");
        
        rabbitTemplate.convertAndSend("commande.exchange", "commande.creer", event);
        logger.debug("📤 Événement 'commande.creer' envoyé pour ID: {}", commande.getId());
    }
    
    private void envoyerEvenementStock(Long produitId, Integer avant, Integer apres, 
                                      Long commandeId, String operation) {
        Map<String, Object> event = new HashMap<>();
        event.put("eventId", UUID.randomUUID().toString());
        event.put("eventType", "STOCK_MODIFIE");
        event.put("produitId", produitId);
        event.put("ancienStock", avant);
        event.put("nouveauStock", apres);
        event.put("commandeId", commandeId);
        event.put("operation", operation);
        event.put("timestamp", LocalDateTime.now().toString());
        event.put("sourceService", "service-commande");
        
        rabbitTemplate.convertAndSend("commande.exchange", "stock.maj", event);
        logger.debug("📤 Événement 'stock.maj' envoyé pour produit: {}", produitId);
    }
    
    private void envoyerEvenementNotification(Commande commande) {
        Map<String, Object> event = new HashMap<>();
        event.put("eventId", UUID.randomUUID().toString());
        event.put("eventType", "NOTIFICATION_COMMANDE");
        event.put("commandeId", commande.getId());
        event.put("clientId", commande.getClientId());
        event.put("statut", commande.getStatut());
        event.put("total", commande.getTotal());
        event.put("timestamp", LocalDateTime.now().toString());
        event.put("message", "Votre commande a été créée avec succès");
        
        rabbitTemplate.convertAndSend("commande.exchange", "commande.notification.client", event);
        logger.debug("📤 Événement notification envoyé pour client: {}", commande.getClientId());
    }
    
    private void envoyerEvenementLog(Commande commande, String action) {
        Map<String, Object> event = new HashMap<>();
        event.put("eventId", UUID.randomUUID().toString());
        event.put("eventType", "LOG_COMMANDE");
        event.put("commandeId", commande.getId());
        event.put("action", action);
        event.put("timestamp", LocalDateTime.now().toString());
        event.put("service", "service-commande");
        event.put("niveau", "INFO");
        event.put("message", String.format("Commande %s %s", commande.getId(), action));
        
        rabbitTemplate.convertAndSend("broadcast.exchange", "", event);
        logger.debug("📤 Événement log broadcasté pour commande: {}", commande.getId());
    }
    
   @Transactional
    public Optional<CommandeResponse> updateStatut(Long id, String nouveauStatut, Long adminId) {
    return commandeRepository.findById(id)
            .map(commande -> {
                // Vérifier les permissions si adminId est fourni
                if (adminId != null && !commande.getAdminId().equals(adminId)) {
                    throw new RuntimeException("Vous n'avez pas les permissions pour modifier cette commande");
                }
                
                String ancienStatut = commande.getStatut();
                commande.setStatut(nouveauStatut);
                Commande saved = commandeRepository.save(commande);
                
                // Si l'admin annule la commande, restaurer le stock
                if ("ANNULEE".equals(nouveauStatut) && !"ANNULEE".equals(ancienStatut)) {
                    restaurerStocksViaRabbitMQ(saved);
                    envoyerEvenementStatutChange(saved, ancienStatut, nouveauStatut, true);
                } else {
                    envoyerEvenementStatutChange(saved, ancienStatut, nouveauStatut, false);
                }
                
                return saved;
            })
            .map(this::convertToResponse);
}

private void envoyerEvenementStatutChange(Commande commande, String ancien, String nouveau, boolean restaurerStock) {
    try {
        Map<String, Object> event = new HashMap<>();
        event.put("eventId", UUID.randomUUID().toString());
        event.put("eventType", "COMMANDE_STATUT_CHANGE");
        event.put("commandeId", commande.getId());
        event.put("clientId", commande.getClientId());
        event.put("ancienStatut", ancien);
        event.put("nouveauStatut", nouveau);
        event.put("timestamp", LocalDateTime.now().toString());
        event.put("restaurerStock", restaurerStock);
        
        rabbitTemplate.convertAndSend("commande.exchange", "commande.statut.change", event);
        logger.info("📤 Événement statut changé envoyé: {} -> {} (restaurerStock: {})", ancien, nouveau, restaurerStock);
        
    } catch (Exception e) {
        logger.error("❌ Erreur envoi événement statut: {}", e.getMessage());
    }
}
    
    
    private void validateCommandeRequest(CommandeRequest request) {
        if (request.getClientId() == null || request.getClientId() <= 0) {
            throw new RuntimeException("ID client invalide");
        }
        
        if (request.getLignes() == null || request.getLignes().isEmpty()) {
            throw new RuntimeException("La commande doit contenir au moins un produit");
        }
    }
    
    private boolean verifierClientAvecCircuitBreaker(Long clientId) {
        CircuitBreaker circuitBreaker = circuitBreakerFactory.create("clientService");
        
        return circuitBreaker.run(
            () -> {
                logger.info("Tentative de vérification client ID: {}", clientId);
                String url = clientServiceUrl + "/api/clients/" + clientId;
                ResponseEntity<String> response = restTemplate.getForEntity(url, String.class);
                return response.getStatusCode().is2xxSuccessful();
            },
            throwable -> {
                logger.error("⚠️ FALLBACK ACTIVÉ pour vérification client ID: {}", clientId);
                return false;
            }
        );
    }
    
    private List<ProduitInfo> validerProduitsAvecCircuitBreaker(List<CommandeRequest.LigneCommandeRequest> lignes) {
        List<ProduitInfo> produitsValides = new ArrayList<>();
        
        for (CommandeRequest.LigneCommandeRequest ligneRequest : lignes) {
            ProduitInfo produitInfo = getProduitInfoAvecCircuitBreaker(ligneRequest.getProduitId());
            
            if (produitInfo == null) {
                throw new RuntimeException("Produit non trouvé avec l'ID: " + ligneRequest.getProduitId());
            }
            
            if (produitInfo.getQuantiteStock() < ligneRequest.getQuantite()) {
                throw new RuntimeException("Stock insuffisant pour le produit: " + produitInfo.getNom());
            }
            
            produitInfo.setQuantiteDemandee(ligneRequest.getQuantite());
            produitsValides.add(produitInfo);
        }
        
        return produitsValides;
    }
    
    private ProduitInfo getProduitInfoAvecCircuitBreaker(Long produitId) {
        CircuitBreaker circuitBreaker = circuitBreakerFactory.create("produitService");
        
        return circuitBreaker.run(
            () -> {
                String url = produitServiceUrl + "/api/produits/" + produitId;
                ResponseEntity<ProduitInfo> response = restTemplate.getForEntity(url, ProduitInfo.class);
                
                if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                    return response.getBody();
                }
                return null;
            },
            throwable -> {
                logger.error("⚠️ FALLBACK ACTIVÉ pour getProduitInfo ID: {}", produitId);
                ProduitInfo fallbackProduit = new ProduitInfo();
                fallbackProduit.setId(produitId);
                fallbackProduit.setNom("Produit temporairement indisponible");
                fallbackProduit.setPrix(BigDecimal.ZERO);
                fallbackProduit.setQuantiteStock(0);
                fallbackProduit.setAdminId(0L);
                return fallbackProduit;
            }
        );
    }
    
    private boolean decrementerStockAvecCircuitBreaker(Long produitId, Integer quantite) {
        CircuitBreaker circuitBreaker = circuitBreakerFactory.create("produitService");
        
        return circuitBreaker.run(
            () -> {
                String url = produitServiceUrl + "/api/produits/" + produitId + 
                            "/decrementer-stock?quantite=" + quantite;
                ResponseEntity<Void> response = restTemplate.exchange(
                    url, 
                    org.springframework.http.HttpMethod.PUT, 
                    null, 
                    Void.class
                );
                return response.getStatusCode().is2xxSuccessful();
            },
            throwable -> {
                logger.error("⚠️ FALLBACK ACTIVÉ pour décrémenter stock produit ID: {}", produitId);
                return false;
            }
        );
    }
    
    public List<CommandeResponse> getCommandesByAdmin(Long adminId) {
        if (adminId == null || adminId <= 0) {
            throw new IllegalArgumentException("ID admin invalide");
        }
        List<Commande> commandes = commandeRepository.findByAdminId(adminId);
        return commandes.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }
    
    public List<CommandeResponse> getAllCommandes(Long adminId) {
        if (adminId != null && adminId > 0) {
            return getCommandesByAdmin(adminId);
        } else {
            return commandeRepository.findAll().stream()
                    .map(this::convertToResponse)
                    .collect(Collectors.toList());
        }
    }
    
    public List<CommandeResponse> getAllCommandes() {
        return getAllCommandes(null);
    }
    
    public List<CommandeResponse> getCommandesByStatutAndAdmin(String statut, Long adminId) {
        if (adminId == null || adminId <= 0) {
            throw new IllegalArgumentException("ID admin invalide");
        }
        List<Commande> commandes = commandeRepository.findByAdminIdAndStatut(adminId, statut);
        return commandes.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }
    
    public List<CommandeResponse> getCommandesByClient(Long clientId, Long adminId) {
        if (adminId != null && adminId > 0) {
            List<Commande> commandes = commandeRepository.findByClientId(clientId);
            return commandes.stream()
                    .filter(commande -> adminId.equals(commande.getAdminId()))
                    .map(this::convertToResponse)
                    .collect(Collectors.toList());
        } else {
            List<Commande> commandes = commandeRepository.findByClientId(clientId);
            return commandes.stream()
                    .map(this::convertToResponse)
                    .collect(Collectors.toList());
        }
    }
    
    public List<CommandeResponse> getCommandesByClient(Long clientId) {
        return getCommandesByClient(clientId, null);
    }
    
    public Optional<CommandeResponse> getCommandeById(Long id) {
        return commandeRepository.findById(id)
                .map(this::convertToResponse);
    }
    
    private CommandeResponse convertToResponse(Commande commande) {
        CommandeResponse response = new CommandeResponse();
        response.setId(commande.getId());
        response.setClientId(commande.getClientId());
        response.setDateCommande(commande.getDateCommande());
        response.setStatut(commande.getStatut());
        response.setTotal(commande.getTotal());
        response.setAdresseLivraison(commande.getAdresseLivraison());
        response.setAdminId(commande.getAdminId());
        
        List<CommandeResponse.LigneCommandeResponse> lignes = new ArrayList<>();
        if (commande.getLignesCommande() != null) {
            for (LigneCommande ligne : commande.getLignesCommande()) {
                CommandeResponse.LigneCommandeResponse ligneResponse = new CommandeResponse.LigneCommandeResponse();
                ligneResponse.setProduitId(ligne.getProduitId());
                ligneResponse.setQuantite(ligne.getQuantite());
                ligneResponse.setPrixUnitaire(ligne.getPrixUnitaire());
                ligneResponse.setSousTotal(ligne.getSousTotal());
                
                try {
                    ProduitInfo produitInfo = getProduitInfoAvecCircuitBreaker(ligne.getProduitId());
                    if (produitInfo != null) {
                        ligneResponse.setNomProduit(produitInfo.getNom());
                        ligneResponse.setAdminId(produitInfo.getAdminId());
                    }
                } catch (Exception e) {
                    ligneResponse.setNomProduit("Produit #" + ligne.getProduitId());
                }
                
                lignes.add(ligneResponse);
            }
        }
        response.setLignes(lignes);
        
        return response;
    }
    
    public static class ProduitInfo {
        @JsonProperty("id") private Long id;
        @JsonProperty("nom") private String nom;
        @JsonProperty("description") private String description;
        @JsonProperty("prix") private BigDecimal prix;
        @JsonProperty("quantiteStock") private Integer quantiteStock;
        @JsonProperty("categorie") private String categorie;
        @JsonProperty("imageUrl") private String imageUrl;
        @JsonProperty("adminId") private Long adminId;
        private Integer quantiteDemandee;
        
        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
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
        public Long getAdminId() { return adminId; }
        public void setAdminId(Long adminId) { this.adminId = adminId; }
        public Integer getQuantiteDemandee() { return quantiteDemandee; }
        public void setQuantiteDemandee(Integer quantiteDemandee) { this.quantiteDemandee = quantiteDemandee; }
    }
    @Transactional
public Map<String, Object> annulerCommandeParAdmin(Long commandeId) {
    Map<String, Object> result = new HashMap<>();
    
    try {
        // 1. Récupérer la commande
        Commande commande = commandeRepository.findById(commandeId)
                .orElseThrow(() -> new RuntimeException("Commande non trouvée avec l'ID: " + commandeId));
        
        // 2. Sauvegarder l'ancien statut pour l'événement
        String ancienStatut = commande.getStatut();
        
        // 3. Mettre à jour le statut
        commande.setStatut("ANNULEE");
        commandeRepository.save(commande);
        
        // 4. Restaurer les stocks via RabbitMQ
        restaurerStocksViaRabbitMQ(commande);
        
        // 5. Émettre les événements
        envoyerEvenementAnnulationAdmin(commande, ancienStatut);
        
        result.put("success", true);
        result.put("message", "Commande annulée par l'admin avec succès");
        result.put("commandeId", commande.getId());
        result.put("statut", commande.getStatut());
        result.put("stockRestaure", true);
        
        logger.info("✅ Commande {} annulée par l'admin", commandeId);
        
    } catch (Exception e) {
        logger.error("❌ Erreur lors de l'annulation admin: {}", e.getMessage(), e);
        result.put("success", false);
        result.put("message", "Erreur lors de l'annulation: " + e.getMessage());
    }
    
    return result;
}

private void envoyerEvenementAnnulationAdmin(Commande commande, String ancienStatut) {
    try {
        Map<String, Object> event = new HashMap<>();
        event.put("eventId", UUID.randomUUID().toString());
        event.put("eventType", "COMMANDE_ANNULEE_ADMIN");
        event.put("commandeId", commande.getId());
        event.put("clientId", commande.getClientId());
        event.put("adminId", commande.getAdminId());
        event.put("ancienStatut", ancienStatut);
        event.put("nouveauStatut", commande.getStatut());
        event.put("total", commande.getTotal());
        event.put("timestamp", LocalDateTime.now().toString());
        event.put("message", "Commande annulée par l'administrateur");
        event.put("sourceService", "service-commande");
        
        rabbitTemplate.convertAndSend("commande.exchange", "commande.annulation.admin", event);
        
        // Notification au client
        Map<String, Object> notification = new HashMap<>(event);
        notification.put("eventType", "NOTIFICATION_ANNULEE_ADMIN");
        rabbitTemplate.convertAndSend("commande.exchange", "commande.notification.client", notification);
        
        // Log broadcast
        Map<String, Object> logEvent = new HashMap<>();
        logEvent.put("eventId", UUID.randomUUID().toString());
        logEvent.put("eventType", "LOG_COMMANDE_ANNULEE_ADMIN");
        logEvent.put("commandeId", commande.getId());
        logEvent.put("adminId", commande.getAdminId());
        logEvent.put("action", "ANNULATION_ADMIN");
        logEvent.put("timestamp", LocalDateTime.now().toString());
        logEvent.put("service", "service-commande");
        logEvent.put("niveau", "INFO");
        logEvent.put("message", String.format("Commande %s annulée par l'admin %s", commande.getId(), commande.getAdminId()));
        rabbitTemplate.convertAndSend("broadcast.exchange", "", logEvent);
        
        logger.info("📤 Événements annulation admin envoyés pour commande: {}", commande.getId());
        
    } catch (Exception e) {
        logger.error("❌ Erreur envoi événement annulation admin: {}", e.getMessage());
    }
}
}