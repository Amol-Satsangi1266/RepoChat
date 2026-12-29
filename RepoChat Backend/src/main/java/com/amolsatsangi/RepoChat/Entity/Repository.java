package com.amolsatsangi.RepoChat.Entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Table(name = "repositories", uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "github_repo_id"}))
public class Repository {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private UUID userId;

    @Column(nullable = false)
    private long githubRepoId;

    @Column(nullable = false)
    private String owner;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String fullName;

    private boolean isPrivate;

    private String defaultBranch;

    private String language;

    private String htmlUrl;

    @Column(columnDefinition = "TEXT")
    private String description;

    // Last push on GitHub (not our own updatedAt). Null until the repo has been synced.
    private Instant pushedAt;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private IndexStatus indexStatus = IndexStatus.PENDING;

    private Instant indexedAt;

    private int chunkCount = 0;

    private int filesTotal = 0;

    private int filesProcessed = 0;

    @Column(columnDefinition = "TEXT")
    private String errorMessage;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @Column(nullable = false)
    private Instant updatedAt;

    @PrePersist
    void onCreate() {
        Instant now = Instant.now();
        if (createdAt == null) {
            createdAt = now;
        }
        updatedAt = now;
        if (indexStatus == null) {
            indexStatus = IndexStatus.PENDING;
        }
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = Instant.now();
    }
}
