package com.exemple.client.service;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class PasswordService {
    
    private final BCryptPasswordEncoder passwordEncoder;
    
    public PasswordService() {
        this.passwordEncoder = new BCryptPasswordEncoder();
    }
    
    public String hashPassword(String plainPassword) {
        String hash = passwordEncoder.encode(plainPassword);
        System.out.println("Hashing password - Plain: " + plainPassword + " → Hash: " + hash);
        return hash;
    }
    
    public boolean checkPassword(String plainPassword, String hashedPassword) {
        System.out.println("Checking password - Plain: " + plainPassword + " vs Hash: " + hashedPassword);
        boolean result = passwordEncoder.matches(plainPassword, hashedPassword);
        System.out.println("Password check result: " + result);
        return result;
    }
}