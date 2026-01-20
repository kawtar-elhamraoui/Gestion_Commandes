// src/main/java/com/exemple/produit/config/RestTemplateConfig.java
package com.exemple.produit.config;

import org.springframework.boot.web.client.RestTemplateBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestTemplate;

import java.time.Duration;

@Configuration
public class RestTemplateConfig {
    
    @Bean
    public RestTemplate restTemplate(RestTemplateBuilder builder) {
        return builder
            // Timeout de connexion
            .setConnectTimeout(Duration.ofSeconds(2))
            // Timeout de lecture
            .setReadTimeout(Duration.ofSeconds(3))
            // Gestionnaires d'erreurs
            .errorHandler(new CustomResponseErrorHandler())
            // Intercepteurs pour logging
            .interceptors(new RestTemplateLoggingInterceptor())
            .build();
    }
}