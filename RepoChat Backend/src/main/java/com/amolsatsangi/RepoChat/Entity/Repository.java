package com.amolsatsangi.RepoChat.Entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

import java.util.UUID;

@Entity
@Table(name = "repositories", uniqueConstraints = @UniqueConstraint(columnNames = {"user_id","github_repo_Id"}))
public class Repository {

    private UUID id;

    private UUID userId;

    private long githubRepoId;

    private String owner;

    private String name;

    private String fullName;

    private boolean isPrivate;
    
    private String defaultBranch;

}
