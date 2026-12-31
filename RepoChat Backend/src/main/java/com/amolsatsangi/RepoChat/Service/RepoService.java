package com.amolsatsangi.RepoChat.Service;

import com.amolsatsangi.RepoChat.Dto.IndexStatusResponse;
import com.amolsatsangi.RepoChat.Dto.RepositoryResponse;
import com.amolsatsangi.RepoChat.Entity.Repository;
import com.amolsatsangi.RepoChat.Entity.User;
import com.amolsatsangi.RepoChat.Exceptions.NotFoundException;
import com.amolsatsangi.RepoChat.Repository.RepositoryRepository;
import com.amolsatsangi.RepoChat.Service.Github.GithubApiClient;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class RepoService {

    private final RepositoryRepository repositoryRepository;
    private final GithubApiClient githubApiClient;
    private final UserService userService;

    @Transactional
    public List<RepositoryResponse> syncAndListRepo(UUID userId) {
        User user = userService.requiredById(userId);
        String token = userService.decryptAccessToken(user);
        List<Map<String, Object>> remoteRepos = githubApiClient.listUserRepos(token);

        List<Repository> toSave = new ArrayList<>();
        for (Map<String, Object> remote : remoteRepos) {
            Long githubRepoId = toLong(remote.get("id"));
            if (githubRepoId == null) {
                continue;
            }

            // Update the existing row if we already have this repo, otherwise create a new one.
            // Index fields (status, counts) are left alone so a sync never resets indexing progress.
            Repository repo = repositoryRepository
                    .findByUserIdAndGithubRepoId(userId, githubRepoId)
                    .orElseGet(Repository::new);

            repo.setUserId(userId);
            repo.setGithubRepoId(githubRepoId);
            repo.setOwner(ownerLogin(remote));
            repo.setName(toStr(remote.get("name")));
            repo.setFullName(toStr(remote.get("full_name")));
            repo.setPrivate(Boolean.TRUE.equals(remote.get("private")));
            String defaultBranch = toStr(remote.get("default_branch"));
            repo.setDefaultBranch(defaultBranch != null ? defaultBranch : "main");   // empty repos have no branch
            repo.setLanguage(toStr(remote.get("language")));
            repo.setHtmlUrl(toStr(remote.get("html_url")));
            repo.setDescription(toStr(remote.get("description")));
            repo.setPushedAt(toInstant(remote.get("pushed_at")));

            toSave.add(repo);
        }
        repositoryRepository.saveAll(toSave);

        return listSorted(userId);
    }

    @Transactional(readOnly = true)
    public List<RepositoryResponse> listSorted(UUID userId) {
        return repositoryRepository.findRecentlyPushed(userId)
                .stream()
                .map(RepositoryResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public Repository requireOwned(UUID repoId, UUID userId) {
        return repositoryRepository.findByIdAndUserId(repoId, userId)
                .orElseThrow(() -> new NotFoundException("Repository not found"));
    }

    @Transactional(readOnly = true)
    public IndexStatusResponse status(UUID repoId, UUID userId) {
        Repository repo = requireOwned(repoId, userId);
        return new IndexStatusResponse(
                repo.getId(),
                repo.getIndexStatus(),
                repo.getFilesTotal(),
                repo.getFilesProcessed(),
                repo.getChunkCount(),
                repo.getIndexedAt(),
                repo.getErrorMessage());
    }

    private static String ownerLogin(Map<String, Object> remote) {
        if (remote.get("owner") instanceof Map<?, ?> owner) {
            return toStr(owner.get("login"));
        }
        return null;
    }

    private static String toStr(Object value) {
        return value == null ? null : String.valueOf(value);
    }

    // GitHub sends dates like "2026-12-28T10:00:00Z".
    private static Instant toInstant(Object value) {
        return value == null ? null : Instant.parse(String.valueOf(value));
    }


    private static Long toLong(Object value) {
        if (value == null) {
            return null;
        }
        if (value instanceof Number number) {
            return number.longValue();
        }
        return Long.parseLong(String.valueOf(value));
    }
}
