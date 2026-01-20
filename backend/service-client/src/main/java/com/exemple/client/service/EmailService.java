package com.exemple.client.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.JavaMailSenderImpl;
import org.springframework.messaging.MessagingException;
import org.springframework.stereotype.Service;

@Service
public class EmailService {
    
    private final JavaMailSender mailSender;
    
    @Value("${spring.mail.username}")
    private String fromEmail;
    
    @Autowired
    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
        
        if (mailSender instanceof JavaMailSenderImpl) {
            JavaMailSenderImpl impl = (JavaMailSenderImpl) mailSender;
            System.out.println("✅ Configuration SMTP détectée:");
            System.out.println("   Host: " + impl.getHost());
            System.out.println("   Port: " + impl.getPort());
            System.out.println("   Username: " + impl.getUsername());
            System.out.println("   Protocol: " + impl.getProtocol());
        }
    }
    
    public void sendVerificationEmail(String toEmail, String verificationCode) {
        try {
            System.out.println("\n📧 Tentative d'envoi email à: " + toEmail);
            System.out.println("   Depuis: " + fromEmail);
            System.out.println("   Via: " + mailSender);
            
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject("🔐 Vérification de votre compte - E-commerce");
            
            String textContent = String.format(
                "Bonjour,\n\n" +
                "Votre code de vérification est : %s\n\n" +
                "Ce code expire dans 15 minutes.\n\n" +
                "Si vous n'avez pas créé de compte, veuillez ignorer cet email.\n\n" +
                "Cordialement,\n" +
                "L'équipe E-commerce",
                verificationCode
            );
            
            message.setText(textContent);
            
            
            testSMTPConnection();
            
            mailSender.send(message);
            
            System.out.println("✅ Email envoyé avec succès à : " + toEmail);
            System.out.println("📧 Code envoyé : " + verificationCode);
            
        } catch (Exception e) {
            System.err.println("\n ERREUR SMTP:");
            System.err.println("   Message: " + e.getMessage());
            if (e.getCause() != null) {
                System.err.println("   Cause: " + e.getCause().getMessage());
            }
            
            // Fallback obligatoire
            System.out.println("\n" + "=".repeat(70));
            System.out.println(" [FALLBACK] Code de vérification (console):");
            System.out.println("   Email : " + toEmail);
            System.out.println("   Code  : " + verificationCode);
            System.out.println("=".repeat(70) + "\n");
            
            throw new RuntimeException("Échec envoi email: " + e.getMessage());
        }
    }
    
    private void testSMTPConnection() throws jakarta.mail.MessagingException {
        try {
            System.out.println("🔍 Test connexion SMTP...");
            JavaMailSenderImpl impl = (JavaMailSenderImpl) mailSender;
            impl.testConnection();
            System.out.println(" Connexion SMTP OK");
        } catch (MessagingException e) {
            System.err.println(" Test connexion SMTP échoué: " + e.getMessage());
            throw new RuntimeException("SMTP non disponible: " + e.getMessage());
        }
    }
}