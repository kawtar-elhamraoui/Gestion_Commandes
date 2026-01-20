// src/main/java/com/exemple/produit/config/RestTemplateLoggingInterceptor.java
package com.exemple.produit.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpRequest;
import org.springframework.http.client.ClientHttpRequestExecution;
import org.springframework.http.client.ClientHttpRequestInterceptor;
import org.springframework.http.client.ClientHttpResponse;

import java.io.IOException;

public class RestTemplateLoggingInterceptor implements ClientHttpRequestInterceptor {
    
    private static final Logger logger = LoggerFactory.getLogger(RestTemplateLoggingInterceptor.class);
    
    @Override
    public ClientHttpResponse intercept(HttpRequest request, byte[] body, 
                                      ClientHttpRequestExecution execution) throws IOException {
        
        long startTime = System.currentTimeMillis();
        
        
        logger.info("⏩ REST Request: {} {} (Body size: {} bytes)", 
            request.getMethod(), 
            request.getURI(),
            body.length);
        
        try {
            ClientHttpResponse response = execution.execute(request, body);
            
            long duration = System.currentTimeMillis() - startTime;
            
            
            logger.info("⏪ REST Response: {} {} - Status: {} - Time: {}ms", 
                request.getMethod(), 
                request.getURI(),
                response.getStatusCode(),
                duration);
            
            return response;
            
        } catch (Exception e) {
            long duration = System.currentTimeMillis() - startTime;
            logger.error("❌ REST Error: {} {} - Error: {} - Time: {}ms", 
                request.getMethod(), 
                request.getURI(),
                e.getMessage(),
                duration);
            throw e;
        }
    }
}