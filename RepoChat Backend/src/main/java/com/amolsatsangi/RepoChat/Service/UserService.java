package com.amolsatsangi.RepoChat.Service;

import com.amolsatsangi.RepoChat.Entity.User;
import com.amolsatsangi.RepoChat.Repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.encrypt.TextEncryptor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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

}
