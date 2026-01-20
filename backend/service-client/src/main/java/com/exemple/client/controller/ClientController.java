package com.exemple.client.controller;

import com.exemple.client.dto.ClientInfo;
import com.exemple.client.model.Client;
import com.exemple.client.service.ClientService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/clients")
public class ClientController {
    
    @Autowired
    private ClientService clientService;
    
    @GetMapping("/test")
    public String test() {
        return "Service Client fonctionne sur port 8082!";
    }
    
    @GetMapping
    public List<Client> getAllClients() {
        return clientService.getAllClients();
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Client> getClientById(@PathVariable Long id) {
        return clientService.getClientById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @GetMapping("/{id}/info")
    public ResponseEntity<ClientInfo> getClientInfo(@PathVariable Long id) {
        System.out.println("DEBUG: Appel GET /clients/" + id + "/info");
        
        return clientService.getClientById(id)
                .map(client -> {
                    ClientInfo info = new ClientInfo();
                    info.setId(client.getId());
                    info.setNom(client.getNom());
                    info.setEmail(client.getEmail());
                    info.setTelephone(client.getTelephone());
                    info.setAdresse(client.getAdresse());
                    
                    System.out.println("DEBUG: ClientInfo retourné pour ID " + id + ": " + info.getNom());
                    return ResponseEntity.ok(info);
                })
                .orElseGet(() -> {
                    System.out.println("DEBUG: Client non trouvé pour ID " + id);
                    return ResponseEntity.notFound().build();
                });
    }
    
    @GetMapping("/{id}/roles")
    public ResponseEntity<List<String>> getClientRoles(@PathVariable Long id) {
        System.out.println("DEBUG: Appel GET /clients/" + id + "/roles");
        
        return clientService.getClientById(id)
                .map(client -> {
                    List<String> rolesList = new ArrayList<>(client.getRoles());
                    System.out.println("DEBUG: Rôles pour ID " + id + ": " + rolesList);
                    return ResponseEntity.ok(rolesList);
                })
                .orElseGet(() -> {
                    System.out.println("DEBUG: Client non trouvé pour rôles ID " + id);
                    return ResponseEntity.notFound().build();
                });
    }
}