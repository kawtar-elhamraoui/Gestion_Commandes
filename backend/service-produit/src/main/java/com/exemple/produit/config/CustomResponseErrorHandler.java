// src/main/java/com/exemple/produit/config/CustomResponseErrorHandler.java
package com.exemple.produit.config;

import org.springframework.http.client.ClientHttpResponse;
import org.springframework.web.client.ResponseErrorHandler;

import java.io.IOException;

public class CustomResponseErrorHandler implements ResponseErrorHandler {
    
    @Override
    public boolean hasError(ClientHttpResponse response) throws IOException {
        return response.getStatusCode().is4xxClientError() || 
               response.getStatusCode().is5xxServerError();
    }
    
    @Override
    public void handleError(ClientHttpResponse response) throws IOException {
        
        System.err.println("⚠️ HTTP Error: " + response.getStatusCode() + 
                         " - " + response.getStatusText());
    }
}