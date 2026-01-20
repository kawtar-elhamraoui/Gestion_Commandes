package com.example.gateway.filter;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cloud.gateway.filter.GatewayFilter;
import org.springframework.cloud.gateway.filter.factory.AbstractGatewayFilterFactory;
import org.springframework.stereotype.Component;

@Component
public class AuthFilter extends AbstractGatewayFilterFactory<AuthFilter.Config> {
    
    private static final Logger logger = LoggerFactory.getLogger(AuthFilter.class);
    
    public AuthFilter() {
        super(Config.class);
    }
    
    public static class Config {
        
    }
    
    @Override
    public GatewayFilter apply(Config config) {
        return (exchange, chain) -> {
            logger.info("Auth Filter - Path: {}", exchange.getRequest().getPath());
            return chain.filter(exchange);
        };
    }
}