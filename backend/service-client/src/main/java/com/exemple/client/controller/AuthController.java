package com.exemple.client.controller;

import com.exemple.client.dto.AuthRequest;
import com.exemple.client.dto.AuthResponse;
import com.exemple.client.dto.RegisterRequest;
import com.exemple.client.dto.VerificationRequest;
import com.exemple.client.service.AuthService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@Validated
public class AuthController {
    
    private static final Logger logger = LoggerFactory.getLogger(AuthController.class);
    
    @Autowired
    private AuthService authService;
    
    @GetMapping("/test")
    public String test() {
        logger.info("Endpoint /test appelé");
        return "API Auth fonctionne! Port: 8082";
    }
    
    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody AuthRequest authRequest) {
        logger.info("Tentative de connexion pour email: {}", authRequest.getEmail());
        
        try {
            AuthResponse response = authService.authenticate(authRequest);
            logger.info("Connexion réussie pour email: {}", authRequest.getEmail());
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            logger.warn("Échec connexion pour email: {} - Raison: {}", 
                authRequest.getEmail(), e.getMessage());
            return createErrorResponse(HttpStatus.UNAUTHORIZED, "Échec authentification", e.getMessage());
        } catch (Exception e) {
            logger.error("Erreur technique lors de la connexion: {}", e.getMessage());
            return createErrorResponse(HttpStatus.INTERNAL_SERVER_ERROR, "Erreur technique", "Veuillez réessayer plus tard");
        }
    }
    
    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest registerRequest) {
        logger.info("Tentative d'inscription pour email: {}", registerRequest.getEmail());
        logger.info("Données reçues: nom={}, email={}, role={}", 
            registerRequest.getNom(), registerRequest.getEmail(), registerRequest.getRole());
        logger.info("Password length: {}", registerRequest.getPassword() != null ? registerRequest.getPassword().length() : 0);
        
        try {
            
            String message = authService.registerAndSendVerification(registerRequest);
            logger.info("Code envoyé à: {}", registerRequest.getEmail());
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Vérification requise");
            response.put("email", registerRequest.getEmail());
            response.put("detail", message);
            response.put("verificationRequired", true);
            response.put("success", true);
            
            return ResponseEntity.ok(response);
            
        } catch (RuntimeException e) {
            logger.error("Échec inscription pour email: {} - Raison: {}", 
                registerRequest.getEmail(), e.getMessage(), e);
            return createErrorResponse(HttpStatus.BAD_REQUEST, "Échec inscription", e.getMessage());
        } catch (Exception e) {
            logger.error("Erreur technique lors de l'inscription: {}", e.getMessage(), e);
            return createErrorResponse(HttpStatus.INTERNAL_SERVER_ERROR, "Erreur technique", "Veuillez réessayer plus tard");
        }
    }
    
    @PostMapping("/verify")
    public ResponseEntity<?> verifyEmail(@Valid @RequestBody VerificationRequest verificationRequest) {
        logger.info("Tentative de vérification pour email: {}", verificationRequest.getEmail());
        
        try {
            AuthResponse response = authService.verifyEmail(verificationRequest);
            logger.info("Vérification réussie pour email: {}", verificationRequest.getEmail());
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            logger.warn("Échec vérification pour email: {} - Raison: {}", 
                verificationRequest.getEmail(), e.getMessage());
            return createErrorResponse(HttpStatus.BAD_REQUEST, "Échec vérification", e.getMessage());
        } catch (Exception e) {
            logger.error("Erreur technique lors de la vérification: {}", e.getMessage());
            return createErrorResponse(HttpStatus.INTERNAL_SERVER_ERROR, "Erreur technique", "Veuillez réessayer plus tard");
        }
    }
    
    @PostMapping("/resend-code")
    public ResponseEntity<?> resendVerificationCode(@RequestBody VerificationRequest verificationRequest) {
        logger.info("Demande de renvoi de code pour: {}", verificationRequest.getEmail());
        
        try {
            String message = authService.resendVerificationCode(verificationRequest.getEmail());
            Map<String, Object> response = new HashMap<>();
            response.put("message", message);
            response.put("success", true);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            logger.warn("Erreur renvoi code: {}", e.getMessage());
            return createErrorResponse(HttpStatus.BAD_REQUEST, "Erreur", e.getMessage());
        } catch (Exception e) {
            logger.error("Erreur technique: {}", e.getMessage());
            return createErrorResponse(HttpStatus.INTERNAL_SERVER_ERROR, "Erreur technique", "Veuillez réessayer plus tard");
        }
    }
    
    // Endpoint de test simple
    @PostMapping("/test-simple")
    public ResponseEntity<?> testSimple(@RequestBody Map<String, String> testData) {
        logger.info("Test simple avec data: {}", testData);
        
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Test réussi");
        response.put("data", testData);
        response.put("timestamp", System.currentTimeMillis());
        
        return ResponseEntity.ok(response);
    }
    
    private ResponseEntity<Map<String, Object>> createErrorResponse(HttpStatus status, String error, String message) {
        Map<String, Object> response = new HashMap<>();
        response.put("error", error);
        response.put("message", message);
        response.put("timestamp", System.currentTimeMillis());
        response.put("success", false);
        return ResponseEntity.status(status).body(response);
    }
}