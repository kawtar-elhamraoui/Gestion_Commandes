package com.exemple.client.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "clients")
public class Client {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private String nom;
    
    @Column(unique = true, nullable = false)
    private String email;
    
    @Column(nullable = false)
    @JsonIgnore
    private String password;
    
    private String telephone;
    private String adresse;
    
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "client_roles", joinColumns = @JoinColumn(name = "client_id"))
    @Column(name = "role")
    private Set<String> roles = new HashSet<>();
    
    
    public Client() {
    }
    
   public Client(String nom, String email, String password, String telephone, String adresse) {
        this.nom = nom;
        this.email = email;
        this.password = password;
        this.telephone = telephone;
        this.adresse = adresse;
        this.roles.add("ROLE_CLIENT");
    }
    
    public Client(String nom, String email, String password, String telephone, String adresse, String role) {
        this.nom = nom;
        this.email = email;
        this.password = password;
        this.telephone = telephone;
        this.adresse = adresse;
        if (role != null && !role.trim().isEmpty()) {
            this.roles.add("ROLE_" + role.toUpperCase());
        } else {
            this.roles.add("ROLE_CLIENT");
        }
    }
    
    public Long getId() {
        return id;
    }
    
    public String getNom() {
        return nom;
    }
    
    public String getEmail() {
        return email;
    }
    
    public String getPassword() {
        return password;
    }
    
    public String getTelephone() {
        return telephone;
    }
    
    public String getAdresse() {
        return adresse;
    }
    
    public Set<String> getRoles() {
        return roles;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public void setNom(String nom) {
        this.nom = nom;
    }
    
    public void setEmail(String email) {
        this.email = email;
    }
    
    public void setPassword(String password) {
        this.password = password;
    }
    
    public void setTelephone(String telephone) {
        this.telephone = telephone;
    }
    
    public void setAdresse(String adresse) {
        this.adresse = adresse;
    }
    
    public void setRoles(Set<String> roles) {
        this.roles = roles;
    }
    
    public void addRole(String role) {
        if (role != null && !role.trim().isEmpty()) {
            this.roles.add("ROLE_" + role.toUpperCase());
        }
    }
    
    public boolean hasRole(String role) {
        return this.roles.contains("ROLE_" + role.toUpperCase());
    }
    
    public void removeRole(String role) {
        this.roles.remove("ROLE_" + role.toUpperCase());
    }
    
    @Override
    public String toString() {
        return "Client{" +
                "id=" + id +
                ", nom='" + nom + '\'' +
                ", email='" + email + '\'' +
                ", telephone='" + telephone + '\'' +
                ", adresse='" + adresse + '\'' +
                ", roles=" + roles +
                '}';
    }
}