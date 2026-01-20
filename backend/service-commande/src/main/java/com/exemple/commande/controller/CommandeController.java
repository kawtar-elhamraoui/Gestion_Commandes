package com.exemple.commande.controller;

import com.exemple.commande.dto.CommandeRequest;
import com.exemple.commande.dto.CommandeResponse;
import com.exemple.commande.model.Commande;
import com.exemple.commande.service.CommandeService;
import com.exemple.commande.repository.CommandeRepository;

import jakarta.ws.rs.POST;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/commandes")
//@CrossOrigin(origins = "http://localhost:3000")
public class CommandeController {
    
    private static final Logger logger = LoggerFactory.getLogger(CommandeController.class);
    
    @Autowired
    private CommandeService commandeService;

     @Autowired
    private CommandeRepository commandeRepository;
    
    @Autowired
    private RabbitTemplate rabbitTemplate;
    
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CommandeResponse creerCommande(@RequestBody CommandeRequest request) {
        return commandeService.creerCommande(request);
    }
    
    @GetMapping("/admin/{adminId}")
    public List<CommandeResponse> getCommandesByAdmin(@PathVariable Long adminId) {
        return commandeService.getCommandesByAdmin(adminId);
    }
    
    @GetMapping
    public List<CommandeResponse> getAllCommandes(@RequestParam(required = false) Long adminId) {
        return commandeService.getAllCommandes(adminId);
    }
    
    @GetMapping("/statut/{statut}/admin/{adminId}")
    public List<CommandeResponse> getCommandesByStatutAndAdmin(
            @PathVariable String statut,
            @PathVariable Long adminId) {
        return commandeService.getCommandesByStatutAndAdmin(statut, adminId);
    }
    
    @GetMapping("/client/{clientId}")
    public List<CommandeResponse> getCommandesByClient(
            @PathVariable Long clientId,
            @RequestParam(required = false) Long adminId) {
        return commandeService.getCommandesByClient(clientId, adminId);
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<CommandeResponse> getCommandeById(@PathVariable Long id) {
        return commandeService.getCommandeById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
   @PutMapping("/{id}/statut")
public ResponseEntity<CommandeResponse> updateStatut(
        @PathVariable Long id, 
        @RequestParam String statut,
        @RequestParam(required = false) Long adminId) {
    
    return commandeService.updateStatut(id, statut, adminId)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
}
    
    @GetMapping("/test")
    public String test() {
        return "Service Commande fonctionne!";
    }

    @PostMapping("/test-rabbitmq")
    public ResponseEntity<Map<String, Object>> testRabbitMQ(@RequestParam(required = false) String message) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            // Créer un événement de test
            Map<String, Object> testEvent = new HashMap<>();
            testEvent.put("eventId", UUID.randomUUID().toString());
            testEvent.put("eventType", "TEST_RABBITMQ");
            testEvent.put("message", message != null ? message : "Test RabbitMQ");
            testEvent.put("timestamp", LocalDateTime.now().toString());
            testEvent.put("source", "test-endpoint");
            testEvent.put("commandeId", 999L);
            testEvent.put("clientId", 1L);
            
            // Envoyer sur différentes routes
            rabbitTemplate.convertAndSend("commande.exchange", "commande.creer", testEvent);
            rabbitTemplate.convertAndSend("commande.exchange", "commande.notification.client", testEvent);
            rabbitTemplate.convertAndSend("commande.exchange", "stock.maj", testEvent);
            
            // Broadcast log
            Map<String, Object> logEvent = new HashMap<>(testEvent);
            logEvent.put("niveau", "INFO");
            logEvent.put("service", "test");
            logEvent.put("message", "Test RabbitMQ depuis endpoint");
            rabbitTemplate.convertAndSend("broadcast.exchange", "", logEvent);
            
            response.put("success", true);
            response.put("message", "4 messages de test envoyés à RabbitMQ");
            response.put("eventId", testEvent.get("eventId"));
            response.put("timestamp", LocalDateTime.now().toString());
            
            logger.info("✅ Test RabbitMQ réussi: {}", message);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("error", e.getMessage());
            response.put("timestamp", LocalDateTime.now().toString());
            
            logger.error("❌ Test RabbitMQ échoué: {}", e.getMessage());
            
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(response);
        }
    }
    @PutMapping("/{id}/annuler-client")
    public ResponseEntity<?> annulerCommandeParClient(@PathVariable Long id) {
        try {
            // Obtenir l'utilisateur actuel (serait normalement via JWT/Spring Security)
            // Pour l'instant, on utilisera un header custom
            // String clientEmail = obtenirClientEmail(); // À implémenter avec sécurité
            
            Map<String, Object> result = commandeService.annulerCommandeParClient(id);
            
            if ((Boolean) result.getOrDefault("success", false)) {
                return ResponseEntity.ok(result);
            } else {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(result);
            }
        } catch (Exception e) {
            logger.error("Erreur lors de l'annulation client: {}", e.getMessage(), e);
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", "Erreur interne du serveur: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }
    @PutMapping("/{id}/annuler-admin")
    public ResponseEntity<?> annulerCommandeParAdmin(
            @PathVariable Long id,
            @RequestParam Long adminId) {
        try {
            // Vérifier que l'admin a le droit d'annuler cette commande
            Commande commande = commandeRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Commande non trouvée"));
            
            if (!commande.getAdminId().equals(adminId)) {
                throw new RuntimeException("Vous n'êtes pas autorisé à annuler cette commande");
            }
            
            Map<String, Object> result = commandeService.annulerCommandeParAdmin(id);
            
            if ((Boolean) result.getOrDefault("success", false)) {
                return ResponseEntity.ok(result);
            } else {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(result);
            }
        } catch (Exception e) {
            logger.error("Erreur lors de l'annulation admin: {}", e.getMessage(), e);
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", "Erreur interne du serveur: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }
}