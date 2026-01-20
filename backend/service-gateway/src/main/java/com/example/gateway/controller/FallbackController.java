package com.example.gateway.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/fallback")
public class FallbackController {
    
    
    @RequestMapping(value = "/client", method = {RequestMethod.GET, RequestMethod.POST, 
                                                RequestMethod.PUT, RequestMethod.DELETE})
    public Mono<ResponseEntity<Map<String, Object>>> clientFallback() {
        return createFallback("Client Service");
    }
    
    @RequestMapping(value = "/produit", method = {RequestMethod.GET, RequestMethod.POST, 
                                                  RequestMethod.PUT, RequestMethod.DELETE})
    public Mono<ResponseEntity<Map<String, Object>>> produitFallback() {
        return createFallback("Produit Service");
    }
    
    @RequestMapping(value = "/commande", method = {RequestMethod.GET, RequestMethod.POST, 
                                                   RequestMethod.PUT, RequestMethod.DELETE})
    public Mono<ResponseEntity<Map<String, Object>>> commandeFallback() {
        return createFallback("Commande Service");
    }
    
    
    @RequestMapping(value = "/**", method = {RequestMethod.GET, RequestMethod.POST, 
                                             RequestMethod.PUT, RequestMethod.DELETE})
    public Mono<ResponseEntity<Map<String, Object>>> genericFallback() {
        return createFallback("Service");
    }
    
    private Mono<ResponseEntity<Map<String, Object>>> createFallback(String serviceName) {
        return Mono.just(ResponseEntity
            .status(HttpStatus.SERVICE_UNAVAILABLE)
            .body(createFallbackResponse(serviceName)));
    }
    
    private Map<String, Object> createFallbackResponse(String serviceName) {
        Map<String, Object> response = new HashMap<>();
        response.put("status", "SERVICE_UNAVAILABLE");
        response.put("service", serviceName);
        response.put("message", "Service is temporarily unavailable. Please try again later.");
        response.put("timestamp", System.currentTimeMillis());
        return response;
    }
}