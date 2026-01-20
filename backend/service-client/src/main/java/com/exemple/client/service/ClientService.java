package com.exemple.client.service;

import com.exemple.client.model.Client;
import com.exemple.client.repository.ClientRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataAccessException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class ClientService {
    
    private static final Logger logger = LoggerFactory.getLogger(ClientService.class);
    
    @Autowired
    private ClientRepository clientRepository;
    
    @Autowired
    private PasswordService passwordService;
    
    @Transactional
public Client registerClient(Client client) {
    logger.info("DEBUT registerClient pour email: {}", client.getEmail());
    
    try {
        // Vérifier une dernière fois si l'email existe déjà
        logger.info("Dernière vérification existence email: {}", client.getEmail());
        if (clientRepository.existsByEmail(client.getEmail())) {
            logger.warn("Email déjà utilisé pendant la vérification: {}", client.getEmail());
            throw new RuntimeException("Email déjà utilisé. Veuillez utiliser un autre email");
        }
        
        logger.info("Hachage du mot de passe...");
        // Hacher le mot de passe
        String hashedPassword = passwordService.hashPassword(client.getPassword());
        client.setPassword(hashedPassword);
        
        logger.info("Sauvegarde définitive dans la base de données...");
        // Sauvegarder le client
        Client savedClient = clientRepository.save(client);
        logger.info("Client créé avec succès - ID: {}, Email: {}", 
            savedClient.getId(), savedClient.getEmail());
        
        return savedClient;
        
    } catch (DataIntegrityViolationException e) {
        logger.error("Violation d'intégrité (email dupliqué): {}", e.getMessage());
        throw new RuntimeException("Email déjà utilisé. Veuillez utiliser un autre email");
    } catch (DataAccessException e) {
        logger.error("ERREUR base de données lors de l'inscription: {}", e.getMessage(), e);
        throw new RuntimeException("Erreur base de données lors de l'inscription");
    } catch (RuntimeException e) {
        logger.error("ERREUR runtime lors de l'inscription: {}", e.getMessage(), e);
        throw e; // Relancer l'exception existante
    } catch (Exception e) {
        logger.error("ERREUR inattendue lors de l'inscription: {}", e.getMessage(), e);
        throw new RuntimeException("Erreur technique lors de l'inscription");
    }
}
    
    @Transactional
    public Client updateClient(Client client) {
        logger.info("Mise à jour client ID: {}", client.getId());
        return clientRepository.save(client);
    }
    
    @Transactional
    public void deleteClient(Long id) {
        logger.info("Suppression client ID: {}", id);
        clientRepository.deleteById(id);
    }
    
    public Optional<Client> getClientByEmail(String email) {
        logger.debug("Recherche client par email: {}", email);
        
        try {
            Optional<Client> client = clientRepository.findByEmail(email);
            if (client.isPresent()) {
                logger.debug("Client trouvé pour email: {}", email);
            } else {
                logger.debug("Client non trouvé pour email: {}", email);
            }
            return client;
        } catch (DataAccessException e) {
            logger.error("Erreur base de données lors de la recherche par email: {}", e.getMessage());
            return Optional.empty();
        }
    }
    
    public Optional<Client> getClientById(Long id) {
        logger.debug("Recherche client par ID: {}", id);
        
        try {
            Optional<Client> client = clientRepository.findById(id);
            if (client.isPresent()) {
                logger.debug("Client trouvé pour ID: {}", id);
            } else {
                logger.debug("Client non trouvé pour ID: {}", id);
            }
            return client;
        } catch (DataAccessException e) {
            logger.error("Erreur base de données lors de la recherche par ID: {}", e.getMessage());
            return Optional.empty();
        }
    }
    
    public List<Client> getAllClients() {
        logger.debug("Récupération de tous les clients");
        
        try {
            List<Client> clients = clientRepository.findAll();
            logger.debug("Nombre de clients récupérés: {}", clients.size());
            return clients;
        } catch (DataAccessException e) {
            logger.error("Erreur base de données lors de la récupération de tous les clients: {}", e.getMessage());
            throw new RuntimeException("Erreur technique lors de la récupération des clients");
        }
    }
    
    public boolean checkPassword(String email, String plainPassword) {
        logger.debug("Vérification mot de passe pour email: {}", email);
        
        try {
            Optional<Client> clientOpt = clientRepository.findByEmail(email);
            if (clientOpt.isPresent()) {
                Client client = clientOpt.get();
                boolean isValid = passwordService.checkPassword(plainPassword, client.getPassword());
                logger.debug("Vérification mot de passe: {}", isValid ? "VALIDE" : "INVALIDE");
                return isValid;
            }
            logger.debug("Client non trouvé pour vérification mot de passe");
            return false;
        } catch (DataAccessException e) {
            logger.error("Erreur base de données lors de la vérification du mot de passe: {}", e.getMessage());
            return false;
        }
    }
    
    public boolean emailExists(String email) {
        try {
            return clientRepository.existsByEmail(email);
        } catch (DataAccessException e) {
            logger.error("Erreur base de données lors de la vérification d'email: {}", e.getMessage());
            return false;
        }
    }
    
    public long countClients() {
        try {
            return clientRepository.count();
        } catch (Exception e) {
            logger.error("Erreur lors du comptage des clients: {}", e.getMessage());
            return 0;
        }
    }
    
    // Méthode de santé pour Actuator
    public boolean isDatabaseHealthy() {
        try {
            // Test simple de connexion à la base de données
            long count = clientRepository.count();
            logger.debug("Test santé base de données réussi - Nombre de clients: {}", count);
            return true;
        } catch (Exception e) {
            logger.error("Test santé base de données échoué: {}", e.getMessage());
            return false;
        }
    }
}