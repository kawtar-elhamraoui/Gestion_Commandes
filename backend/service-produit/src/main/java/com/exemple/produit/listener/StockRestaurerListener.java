package com.exemple.produit.listener;

import com.exemple.produit.service.ProduitService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;

@Component
public class StockRestaurerListener {
    
    private static final Logger logger = LoggerFactory.getLogger(StockRestaurerListener.class);
    
    @Autowired
    private ProduitService produitService;
    
    @RabbitListener(queues = "stock.restaurer.queue")
    public void handleStockRestaurerEvent(Map<String, Object> event) {
        try {
            logger.info("🔄 [RABBITMQ] Événement stock.restaurer reçu: {}", event);
            
            String eventType = (String) event.get("eventType");
            
            
            if ("STOCK_RESTAURATION".equals(eventType) || 
                "COMMANDE_ANNULEE_ADMIN".equals(eventType)) {
                
                Long produitId = convertToLong(event.get("produitId"));
                Integer quantite = (Integer) event.get("quantite");
                Long commandeId = convertToLong(event.get("commandeId"));
                String raison = (String) event.get("raison");
                
                logger.info("📦 Restauration stock pour annulation: {}", commandeId);
                logger.info("   Produit: {}, Quantité: {}, Raison: {}", produitId, quantite, raison);
                
                boolean success = produitService.restaurerStockPourAnnulation(produitId, quantite, commandeId);
                
                if (success) {
                    logger.info("✅ Stock restauré avec succès pour commande: {}", commandeId);
                } else {
                    logger.error("❌ Échec restauration stock pour commande: {}", commandeId);
                }
            }
            
            else if ("COMMANDE_STATUT_CHANGE".equals(eventType)) {
                Boolean restaurerStock = (Boolean) event.get("restaurerStock");
                
                if (Boolean.TRUE.equals(restaurerStock)) {
                    
                    List<Map<String, Object>> lignesCommande = (List<Map<String, Object>>) event.get("lignesCommande");
                    Long commandeId = convertToLong(event.get("commandeId"));
                    
                    if (lignesCommande != null) {
                        for (Map<String, Object> ligne : lignesCommande) {
                            Long produitId = convertToLong(ligne.get("produitId"));
                            Integer quantite = (Integer) ligne.get("quantite");
                            
                            logger.info("📦 Restauration stock via statut change: {}", commandeId);
                            logger.info("   Produit: {}, Quantité: {}", produitId, quantite);
                            
                            boolean success = produitService.restaurerStockPourAnnulation(produitId, quantite, commandeId);
                            
                            if (success) {
                                logger.info("✅ Stock restauré pour produit: {}", produitId);
                            } else {
                                logger.error("❌ Échec restauration stock pour produit: {}", produitId);
                            }
                        }
                    }
                }
            }
        } catch (Exception e) {
            logger.error("❌ Erreur lors du traitement de l'événement stock.restaurer: {}", e.getMessage(), e);
        }
    }
    
    private Long convertToLong(Object obj) {
        if (obj == null) return null;
        if (obj instanceof Number) {
            return ((Number) obj).longValue();
        }
        try {
            return Long.parseLong(obj.toString());
        } catch (Exception e) {
            return null;
        }
    }
}