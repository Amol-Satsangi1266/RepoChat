package com.amolsatsangi.RepoChat.Entity;


import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, unique = true)
    private long githubId;



    private String githubUsername;

    private String displayName;

    private String avatarUrl;

    @Column(columnDefinition = "TEXT")
    private String accessToken;

    private  String tokenScopes;

    private Instant createdAt;

    @PrePersist
    public void onCreate() {
        if (
        createdAt == null
        )
        {
            createdAt = Instant.now();
        }
    }


}
