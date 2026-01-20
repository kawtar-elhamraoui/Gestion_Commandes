package com.exemple.commande.config;

import org.springframework.amqp.core.*;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {
    
    // === EXCHANGES ===
    @Bean
    public TopicExchange commandeExchange() {
        return new TopicExchange("commande.exchange", true, false);
    }
    
    @Bean
    public FanoutExchange broadcastExchange() {
        return new FanoutExchange("broadcast.exchange", true, false);
    }
    
    // === QUEUES ===
    @Bean
    public Queue commandeQueue() {
        return new Queue("commande.queue", true);
    }
    
    @Bean
    public Queue notificationQueue() {
        return new Queue("notification.queue", true);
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
    public Queue annulationClientQueue() {
        return new Queue("annulation.client.queue", true);
    }
    
    @Bean
    public Queue annulationAdminQueue() {
        return new Queue("annulation.admin.queue", true);
    }

    // === BINDINGS ===
    @Bean
    public Binding commandeBinding() {
        return BindingBuilder.bind(commandeQueue())
                .to(commandeExchange())
                .with("commande.#");
    }
    
    @Bean
    public Binding notificationBinding() {
        return BindingBuilder.bind(notificationQueue())
                .to(commandeExchange())
                .with("commande.notification.#");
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
                .with("stock.restaurer.#");  
    }
    
    @Bean
    public Binding annulationClientBinding() {
        return BindingBuilder.bind(annulationClientQueue())
                .to(commandeExchange())
                .with("commande.annulation.client");
    }
     @Bean
    public Binding annulationAdminBinding() {
        return BindingBuilder.bind(annulationAdminQueue())
                .to(commandeExchange())
                .with("commande.annulation.admin");
    }
    @Bean
    public Binding logBroadcastBinding() {
        return BindingBuilder.bind(logQueue())
                .to(broadcastExchange());
    }
    
    // === MESSAGE CONVERTER ===
    @Bean
    public MessageConverter jsonMessageConverter() {
        return new Jackson2JsonMessageConverter();
    }
    
    @Bean
    public RabbitTemplate rabbitTemplate(org.springframework.amqp.rabbit.connection.ConnectionFactory connectionFactory) {
        RabbitTemplate template = new RabbitTemplate(connectionFactory);
        template.setMessageConverter(jsonMessageConverter());
        return template;
    }
    
}