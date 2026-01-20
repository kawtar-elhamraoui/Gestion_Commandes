package com.exemple.client.service;

import com.exemple.client.dto.AuthRequest;
import com.exemple.client.dto.AuthResponse;
import com.exemple.client.dto.RegisterRequest;
import com.exemple.client.dto.VerificationRequest;
import com.exemple.client.model.Client;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class AuthService {
    
    private static final Logger logger = LoggerFactory.getLogger(AuthService.class);
    
    @Autowired
    private ClientService clientService;

    @Autowired(required = false)
    private EmailService emailService;
    
    
    private final Map<String, PendingRegistration> pendingRegistrations = new ConcurrentHashMap<>();
    private static final int CODE_LENGTH = 6;
    private static final long EXPIRATION_TIME = 15 * 60 * 1000; 
    
    public AuthResponse authenticate(AuthRequest authRequest) {
        logger.info("Authentification pour email: {}", authRequest.getEmail());
        
        Optional<Client> clientOpt = clientService.getClientByEmail(authRequest.getEmail());
        
        if (clientOpt.isPresent() && clientService.checkPassword(authRequest.getEmail(), authRequest.getPassword())) {
            Client client = clientOpt.get();
            
            AuthResponse response = new AuthResponse();
            response.setMessage("Connexion réussie");
            response.setEmail(client.getEmail());
            response.setNom(client.getNom());
            response.setId(client.getId());
            response.setSuccess(true);
            response.setRoles(new ArrayList<>(client.getRoles()));
            
            logger.info("Authentification réussie pour: {}", authRequest.getEmail());
            return response;
        } else {
            logger.warn("Authentification échouée pour: {}", authRequest.getEmail());
            throw new RuntimeException("Email ou mot de passe incorrect");
        }
    }
    
    public String registerAndSendVerification(RegisterRequest registerRequest) {
        logger.info("Début registerAndSendVerification pour: {}", registerRequest.getEmail());
        
        try {
           
            if (clientService.emailExists(registerRequest.getEmail())) {
                logger.warn("Email déjà utilisé: {}", registerRequest.getEmail());
                throw new RuntimeException("Email déjà utilisé");
            }
            
            // Vérifier si déjà en attente de vérification
            if (pendingRegistrations.containsKey(registerRequest.getEmail())) {
                PendingRegistration existing = pendingRegistrations.get(registerRequest.getEmail());
                long currentTime = System.currentTimeMillis();
                if (currentTime - existing.timestamp < EXPIRATION_TIME) {
                    logger.warn("Inscription déjà en cours pour: {}", registerRequest.getEmail());
                    throw new RuntimeException("Une inscription est déjà en cours pour cet email");
                } else {
                    
                    pendingRegistrations.remove(registerRequest.getEmail());
                }
            }
            
           
            String verificationCode = generateVerificationCode();
            logger.info("Code généré: {} pour email: {}", verificationCode, registerRequest.getEmail());
            
           
            PendingRegistration pending = new PendingRegistration();
            pending.registerRequest = registerRequest;
            pending.verificationCode = verificationCode;
            pending.timestamp = System.currentTimeMillis();
            
            pendingRegistrations.put(registerRequest.getEmail(), pending);
            
            
            if (emailService != null) {
                try {
                    emailService.sendVerificationEmail(registerRequest.getEmail(), verificationCode);
                    logger.info("Email envoyé (asynchrone) à: {}", registerRequest.getEmail());
                } catch (Exception emailError) {
                    logger.warn("Erreur envoi email, fallback console: {}", emailError.getMessage());
                    
                }
            }
            
           
            System.out.println("\n" + "=".repeat(70));
            System.out.println("📧 CODE DE VÉRIFICATION (CONSOLE - POUR TEST)");
            System.out.println("📩 Email destinataire : " + registerRequest.getEmail());
            System.out.println("🔢 Code de vérification : " + verificationCode);
            System.out.println("⏰ Expire dans : 15 minutes");
            System.out.println("=".repeat(70) + "\n");
            
            logger.info("Inscription initiée pour: {}, code stocké temporairement", registerRequest.getEmail());
            
            if (emailService != null) {
                return String.format(
                    "Un code de vérification a été envoyé à %s. " +
                    "Vérifiez votre boîte de réception (et vos spams). " +
                    "Le code est aussi affiché dans la console du serveur pour test.",
                    registerRequest.getEmail()
                );
            } else {
                return String.format(
                    "Un code de vérification a été généré pour %s. " +
                    "Voir la console du serveur pour le code (développement uniquement).",
                    registerRequest.getEmail()
                );
            }
            
        } catch (Exception e) {
            logger.error("ERREUR dans registerAndSendVerification: {}", e.getMessage(), e);
            throw new RuntimeException("Erreur lors de l'inscription: " + e.getMessage());
        }
    }
    
    public AuthResponse verifyEmail(VerificationRequest verificationRequest) {
        logger.info("Vérification email pour: {}", verificationRequest.getEmail());
        
        PendingRegistration pending = pendingRegistrations.get(verificationRequest.getEmail());
        
        if (pending == null) {
            logger.warn("Aucune inscription en attente pour: {}", verificationRequest.getEmail());
            throw new RuntimeException("Aucune inscription en attente pour cet email. Veuillez recommencer l'inscription.");
        }
        
        
        long currentTime = System.currentTimeMillis();
        if (currentTime - pending.timestamp > EXPIRATION_TIME) {
            pendingRegistrations.remove(verificationRequest.getEmail());
            logger.warn("Code expiré pour: {}", verificationRequest.getEmail());
            throw new RuntimeException("Code expiré. Veuillez recommencer l'inscription");
        }
        
        
        if (!pending.verificationCode.equals(verificationRequest.getVerificationCode())) {
            logger.warn("Code incorrect pour: {}", verificationRequest.getEmail());
            throw new RuntimeException("Code incorrect");
        }
       
        try {
            logger.info("Création du client en base de données...");
            Client client = new Client(
                pending.registerRequest.getNom(),
                pending.registerRequest.getEmail(),
                pending.registerRequest.getPassword(),
                pending.registerRequest.getTelephone(),
                pending.registerRequest.getAdresse(),
                pending.registerRequest.getRole()
            );
            
            Client savedClient = clientService.registerClient(client);
            logger.info("Client créé avec ID: {}", savedClient.getId());
            
            
            pendingRegistrations.remove(verificationRequest.getEmail());
            
            
            AuthResponse response = new AuthResponse();
            response.setMessage("Compte créé et vérifié avec succès");
            response.setEmail(savedClient.getEmail());
            response.setNom(savedClient.getNom());
            response.setId(savedClient.getId());
            response.setSuccess(true);
            response.setRoles(new ArrayList<>(savedClient.getRoles()));
            
            logger.info("Vérification et création réussies pour: {}", verificationRequest.getEmail());
            return response;
            
        } catch (Exception e) {
            logger.error("Erreur lors de la création du client: {}", e.getMessage(), e);
            throw new RuntimeException("Erreur lors de la création du compte: " + e.getMessage());
        }
    }
    
    public String resendVerificationCode(String email) {
        logger.info("Renvoyer code pour: {}", email);
        
        // Vérifier si une inscription est en attente
        PendingRegistration pending = pendingRegistrations.get(email);
        if (pending == null) {
            logger.warn("Aucune inscription en attente pour: {}", email);
            throw new RuntimeException("Aucune inscription en attente pour cet email");
        }
        
        // Vérifier l'expiration
        long currentTime = System.currentTimeMillis();
        if (currentTime - pending.timestamp > EXPIRATION_TIME) {
            pendingRegistrations.remove(email);
            logger.warn("Ancienne inscription expirée pour: {}", email);
            throw new RuntimeException("L'inscription a expiré. Veuillez recommencer");
        }
        
        // Générer un nouveau code
        String newVerificationCode = generateVerificationCode();
        pending.verificationCode = newVerificationCode;
        pending.timestamp = System.currentTimeMillis(); // Reset du timer
        
        // Envoyer le nouveau code (si configuré)
        if (emailService != null) {
            try {
                emailService.sendVerificationEmail(email, newVerificationCode);
                logger.info("Nouvel email envoyé à: {}", email);
            } catch (Exception e) {
                logger.warn("Erreur envoi nouvel email: {}", e.getMessage());
                // Fallback console
            }
        }
        
        // Afficher dans la console
        System.out.println("\n" + "=".repeat(70));
        System.out.println("📧 NOUVEAU CODE DE VÉRIFICATION");
        System.out.println("📩 Email destinataire : " + email);
        System.out.println("🔢 Nouveau code : " + newVerificationCode);
        System.out.println("⏰ Expire dans : 15 minutes");
        System.out.println("=".repeat(70) + "\n");
        
        logger.info("Nouveau code généré pour: {}", email);
        return "Un nouveau code a été envoyé à votre email";
    }
    
    public Map<String, Object> getRegistrationStatus(String email) {
        PendingRegistration pending = pendingRegistrations.get(email);
        
        Map<String, Object> status = new HashMap<>();
        status.put("email", email);
        status.put("hasPendingRegistration", pending != null);
        
        if (pending != null) {
            long currentTime = System.currentTimeMillis();
            long timeElapsed = currentTime - pending.timestamp;
            long timeRemaining = EXPIRATION_TIME - timeElapsed;
            
            status.put("timeRemainingSeconds", timeRemaining / 1000);
            status.put("isExpired", timeRemaining <= 0);
            status.put("timestamp", pending.timestamp);
        }
        
        return status;
    }
    
    public void cleanupExpiredPendingRegistrations() {
        long currentTime = System.currentTimeMillis();
        Iterator<Map.Entry<String, PendingRegistration>> iterator = pendingRegistrations.entrySet().iterator();
        
        int removed = 0;
        while (iterator.hasNext()) {
            Map.Entry<String, PendingRegistration> entry = iterator.next();
            if (currentTime - entry.getValue().timestamp > EXPIRATION_TIME) {
                iterator.remove();
                removed++;
                logger.info("Nettoyage inscription expirée pour: {}", entry.getKey());
            }
        }
        
        if (removed > 0) {
            logger.info("Nettoyage terminé: {} inscriptions expirées supprimées", removed);
        }
    }
    
    public int getPendingRegistrationsCount() {
        return pendingRegistrations.size();
    }
    
    private String generateVerificationCode() {
        Random random = new Random();
        StringBuilder code = new StringBuilder();
        for (int i = 0; i < CODE_LENGTH; i++) {
            code.append(random.nextInt(10));
        }
        return code.toString();
    }
    
    // Classe interne pour stocker les données d'inscription en attente
    private static class PendingRegistration {
        RegisterRequest registerRequest;
        String verificationCode;
        long timestamp;
        
        // Getters et setters (optionnels)
        public RegisterRequest getRegisterRequest() {
            return registerRequest;
        }
        
        public void setRegisterRequest(RegisterRequest registerRequest) {
            this.registerRequest = registerRequest;
        }
        
        public String getVerificationCode() {
            return verificationCode;
        }
        
        public void setVerificationCode(String verificationCode) {
            this.verificationCode = verificationCode;
        }
        
        public long getTimestamp() {
            return timestamp;
        }
        
        public void setTimestamp(long timestamp) {
            this.timestamp = timestamp;
        }
    }
}