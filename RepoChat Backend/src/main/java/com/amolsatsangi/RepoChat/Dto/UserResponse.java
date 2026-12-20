package com.amolsatsangi.RepoChat.Dto;

import com.amolsatsangi.RepoChat.Security.AppUserPrincipal;

import java.util.UUID;

public record UserResponse(
        UUID id,
        long githubId,
        String username,
        String displayName,
        String avatarUrl
) {
    public static UserResponse from(AppUserPrincipal principal) {
        return new UserResponse(
                principal.getUserId(),
                principal.getGithubId(),
                principal.getGithubUsername(),
                principal.getDisplayName(),
                principal.getAvatarUrl());
    }
}
