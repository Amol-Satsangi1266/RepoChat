package com.amolsatsangi.RepoChat.Dto;

import com.amolsatsangi.RepoChat.Entity.IndexStatus;

import java.time.Instant;
import java.util.UUID;

public record IndexStatusResponse(
        UUID repoId,
        IndexStatus status,
        int filesTotal,
        int filesProcessed,
        int chunkCount,
        Instant indexedAt,
        String errorMessage
) {}
