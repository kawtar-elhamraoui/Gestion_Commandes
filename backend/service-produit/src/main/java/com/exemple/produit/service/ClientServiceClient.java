// src/main/java/com/exemple/produit/service/ClientServiceClient.java
package com.exemple.produit.service;

import com.exemple.produit.dto.ClientInfo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.client.circuitbreaker.CircuitBreaker;
import org.springframework.cloud.client.circuitbreaker.CircuitBreakerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.Optional;
import java.util.concurrent.TimeoutException;

@Service
public class ClientServiceClient {
    
    @Value("${client.service.url:http://localhost:8082}")
    private String clientServiceUrl;
    
    @Autowired
    private RestTemplate restTemplate;
    
    @Autowired
    private CircuitBreakerFactory circuitBreakerFactory;
    
    
    public Optional<ClientInfo> getClientById(Long id) {
        CircuitBreaker circuitBreaker = circuitBreakerFactory.create("clientService");
        
        return circuitBreaker.run(
            
            () -> {
                System.out.println("DEBUG: Tentative d'appel client-service pour ID: " + id);
                
                String url = clientServiceUrl + "/api/clients/" + id + "/info";
                System.out.println("DEBUG: URL: " + url);
                
                
                ResponseEntity<ClientInfo> response = restTemplate.getForEntity(url, ClientInfo.class);
                
                if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                    System.out.println("DEBUG: Succès - Client trouvé: " + response.getBody().getNom());
                    return Optional.of(response.getBody());
                } else {
                    System.out.println("DEBUG: Échec - Statut: " + response.getStatusCode());
                    return Optional.empty();
                }
            },
        
            throwable -> {
                System.err.println("⚠️ FALLBACK ACTIVÉ pour getClientById(" + id + ")");
                System.err.println("Erreur: " + throwable.getClass().getSimpleName() + " - " + throwable.getMessage());
                
                
                return handleClientFallback(id, throwable);
            }
        );
    }
    
    
    private Optional<ClientInfo> handleClientFallback(Long id, Throwable throwable) {
        
        if (throwable instanceof TimeoutException || throwable.getCause() instanceof TimeoutException) {
            System.err.println("⏰ Timeout - Service client non répondant");
            
            return Optional.of(createDefaultClientInfo(id));
        } 
        else if (throwable instanceof org.springframework.web.client.HttpClientErrorException.NotFound) {
            System.err.println("🔍 Client non trouvé - ID: " + id);
            return Optional.empty();
        }
        else {
            System.err.println("❌ Erreur inconnue - Fallback générique");
            
            return Optional.of(createDefaultClientInfo(id));
        }
    }
    
    
    private ClientInfo createDefaultClientInfo(Long id) {
        ClientInfo defaultInfo = new ClientInfo();
        defaultInfo.setId(id);
        defaultInfo.setNom("Client Inconnu");
        defaultInfo.setEmail("client@default.com");
        defaultInfo.setTelephone("Non disponible");
        defaultInfo.setAdresse("Adresse non disponible");
        return defaultInfo;
    }
    
   
    public boolean isUserAdmin(Long userId) {
        CircuitBreaker circuitBreaker = circuitBreakerFactory.create("clientService");
        
        return circuitBreaker.run(
            () -> {
                String url = clientServiceUrl + "/api/clients/" + userId + "/roles";
                System.out.println("DEBUG: Vérification admin URL: " + url);
                
                ResponseEntity<String[]> response = restTemplate.getForEntity(url, String[].class);
                
                if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                    for (String role : response.getBody()) {
                        if ("ROLE_ADMIN".equals(role)) {
                            return true;
                        }
                    }
                }
                return false;
            },
            throwable -> {
                System.err.println("⚠️ FALLBACK ADMIN ACTIVÉ pour userId: " + userId);
               
                return false;
            }
        );
    }
}