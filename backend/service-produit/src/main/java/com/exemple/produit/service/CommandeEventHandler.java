package com.exemple.produit.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class CommandeEventHandler {
    
    private static final Logger logger = LoggerFactory.getLogger(CommandeEventHandler.class);
    
    /**
     * Écoute les événements de commande
     */
    @RabbitListener(queues = "commande.queue")
    public void handleCommandeEvent(Map<String, Object> event) {
        try {
            String eventType = (String) event.get("eventType");
            String eventId = (String) event.get("eventId");
            Long commandeId = convertToLong(event.get("commandeId"));
            
            logger.info("""
                📦 [RABBITMQ] Événement commande reçu:
                  Type: {}
                  ID Événement: {}
                  ID Commande: {}
                """, eventType, eventId, commandeId);
            
        } catch (Exception e) {
            logger.error("❌ Erreur traitement événement commande: {}", e.getMessage());
        }
    }
    
    /**
     * Écoute les événements de stock
     */
    @RabbitListener(queues = "stock.queue")
    public void handleStockEvent(Map<String, Object> event) {
        try {
            String eventType = (String) event.get("eventType");
            Long produitId = convertToLong(event.get("produitId"));
            Integer ancienStock = (Integer) event.get("ancienStock");
            Integer nouveauStock = (Integer) event.get("nouveauStock");
            String operation = (String) event.get("operation");
            
            logger.info("""
                📊 [RABBITMQ] Événement stock:
                  Type: {}
                  Produit ID: {}
                  Stock: {} → {} ({})
                """, eventType, produitId, ancienStock, nouveauStock, operation);
            
        } catch (Exception e) {
            logger.error("❌ Erreur traitement événement stock: {}", e.getMessage());
        }
    }
    
    /**
     * Écoute les logs
     */
    @RabbitListener(queues = "log.queue")
    public void handleLogEvent(Map<String, Object> event) {
        try {
            String niveau = (String) event.get("niveau");
            String message = (String) event.get("message");
            String service = (String) event.get("service");
            
            logger.info("[{}] {}: {}", service, niveau, message);
            
        } catch (Exception e) {
            logger.error("❌ Erreur traitement log: {}", e.getMessage());
        }
    }
    
    private Long convertToLong(Object obj) {
        if (obj == null) return null;
        if (obj instanceof Number) {
            return ((Number) obj).longValue();
        }
        return Long.parseLong(obj.toString());
    }
}