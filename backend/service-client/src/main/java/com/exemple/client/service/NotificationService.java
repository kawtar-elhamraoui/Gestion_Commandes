package com.exemple.client.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class NotificationService {
    
    private static final Logger logger = LoggerFactory.getLogger(NotificationService.class);
    
    @RabbitListener(queues = "notification.queue")
    public void handleNotification(Map<String, Object> event) {
        try {
            String eventType = (String) event.get("eventType");
            Long commandeId = convertToLong(event.get("commandeId"));
            Long clientId = convertToLong(event.get("clientId"));
            String statut = (String) event.get("statut");
            String message = (String) event.get("message");
            
            logger.info("""
                📨 [NOTIFICATION] Événement reçu:
                  Type: {}
                  Pour client: {}
                  Commande: {}
                  Statut: {}
                  Message: {}
                """, eventType, clientId, commandeId, statut, message);
            
            // Traitement selon le type
            if ("NOTIFICATION_COMMANDE".equals(eventType)) {
                traiterNotificationCommande(clientId, commandeId, statut, message);
            }
            
        } catch (Exception e) {
            logger.error("❌ Erreur traitement notification: {}", e.getMessage());
        }
    }
    
    @RabbitListener(queues = "log.queue")
    public void handleSystemLog(Map<String, Object> event) {
        // Optionnel: logs système
        String niveau = (String) event.get("niveau");
        if ("ERROR".equals(niveau)) {
            logger.error("🚨 Erreur système détectée: {}", event.get("message"));
        }
    }
    
    private void traiterNotificationCommande(Long clientId, Long commandeId, 
                                           String statut, String message) {
        // Simuler l'envoi de notifications
        logger.info("✉️  Envoi notification au client {}:", clientId);
        logger.info("   - Commande: {}", commandeId);
        logger.info("   - Statut: {}", statut);
        logger.info("   - Message: {}", message);
        
    }
    
    private Long convertToLong(Object obj) {
        if (obj == null) return null;
        if (obj instanceof Number) {
            return ((Number) obj).longValue();
        }
        return Long.parseLong(obj.toString());
    }
}