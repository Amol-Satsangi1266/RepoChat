package com.amolsatsangi.RepoChat.Service;

import com.amolsatsangi.RepoChat.Entity.User;
import com.amolsatsangi.RepoChat.Exceptions.NotFoundException;
import com.amolsatsangi.RepoChat.Repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.encrypt.TextEncryptor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UserService {
    public final UserRepository userRepository;
    public final TextEncryptor textEncryptor;

    @Transactional(readOnly = true)
    public User getUserByGithubId(long githubId) {
        return userRepository.findByGithubId(githubId).orElse(null);
    }

    public String decryptAccessToken(String encryptedAccessToken) {
        return textEncryptor.decrypt(encryptedAccessToken);
    }

    @Transactional(readOnly = true)
    public User requiredById(UUID userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new NotFoundException("User not found: " + userId));
    }

    public String decryptAccessToken(User user) {
        return decryptAccessToken(user.getAccessToken());
    }


    @Transactional
    public User upsertFromGitHub(Map<String, Object> attrs, String accessToken, String scopes) {
        long githubId = ((Number) attrs.get("id")).longValue();
        String login = (String) attrs.get("login");
        String name = (String) attrs.get("name");
        String avatarUrl = (String) attrs.get("avatar_url");

        User user = userRepository.findByGithubId(githubId).orElseGet(User::new);
        user.setGithubId(githubId);
        user.setGithubUsername(login);
        user.setDisplayName(name != null ? name : login);   // GitHub name can be null
        user.setAvatarUrl(avatarUrl);
        user.setAccessToken(textEncryptor.encrypt(accessToken));
        user.setTokenScopes(scopes);

        return userRepository.save(user);
    }
}
