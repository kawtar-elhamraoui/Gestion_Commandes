package com.exemple.produit.config;

import org.springframework.amqp.core.*;
import org.springframework.amqp.rabbit.annotation.EnableRabbit;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
@EnableRabbit
public class RabbitMQConfig {
    
    
    @Bean
    public TopicExchange commandeExchange() {
        return new TopicExchange("commande.exchange", true, false);
    }
    
    @Bean
    public FanoutExchange broadcastExchange() {
        return new FanoutExchange("broadcast.exchange", true, false);
    }
    
    
    @Bean
    public Queue commandeQueue() {
        return new Queue("commande.queue", true);
    }
    
    @Bean
    public Queue stockQueue() {
        return new Queue("stock.queue", true);
    }
    
    @Bean 
    public Queue logQueue() {
        return new Queue("log.queue", true);
    }
    
    
    @Bean
    public Queue stockRestaurerQueue() {
        return new Queue("stock.restaurer.queue", true);
    }
    
    
    @Bean
    public Binding commandeBinding() {
        return BindingBuilder.bind(commandeQueue())
                .to(commandeExchange())
                .with("commande.#");
    }
    
    @Bean
    public Binding stockBinding() {
        return BindingBuilder.bind(stockQueue())
                .to(commandeExchange())
                .with("stock.#");
    }
    
    
    @Bean
    public Binding stockRestaurerBinding() {
        return BindingBuilder.bind(stockRestaurerQueue())
                .to(commandeExchange())
                .with("stock.restaurer");
    }
    
    @Bean
    public Binding logBroadcastBinding() {
        return BindingBuilder.bind(logQueue())
                .to(broadcastExchange());
    }
    
    @Bean
    public MessageConverter jsonMessageConverter() {
        return new Jackson2JsonMessageConverter();
    }
}