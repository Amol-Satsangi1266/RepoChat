package com.amolsatsangi.RepoChat.Service.Github;

import lombok.RequiredArgsConstructor;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpHeaders;
import org.springframework.http.client.ClientHttpResponse;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class GithubApiClient {

    private static final String API_BASE = "https://api.github.com";

    private static final ParameterizedTypeReference<List<Map<String, Object>>> LIST_MAP =
            new ParameterizedTypeReference<>() {};

    private static final ParameterizedTypeReference<Map<String, Object>> MAP =
            new ParameterizedTypeReference<>() {};

    private final RestClient.Builder restClientBuilder;
    private final GithubRateLimiter rateLimiter;

    private RestClient client(String accessToken) {
        return restClientBuilder.clone()
                .baseUrl(API_BASE)
                .defaultHeader(HttpHeaders.AUTHORIZATION, "Bearer " + accessToken)
                .defaultHeader(HttpHeaders.ACCEPT, "application/vnd.github+json")
                .defaultHeader("X-GitHub-Api-Version", "2022-11-28")
                .defaultHeader(HttpHeaders.USER_AGENT, "RepoChat")
                .requestInterceptor((request, body, execution) -> {
                    rateLimiter.acquire();                                  // pause between calls
                    ClientHttpResponse response = execution.execute(request, body);
                    rateLimiter.record(response);                           // read rate-limit headers
                    return response;
                })
                .build();
    }

    public List<Map<String, Object>> listUserRepos(String accessToken) {
        List<Map<String, Object>> all = new ArrayList<>();
        int page = 1;
        while (page <= 10) {
            final int currentPage = page;
            List<Map<String, Object>> pageRepos = client(accessToken)
                    .get()
                    .uri(uriBuilder -> uriBuilder
                            .path("/user/repos")
                            .queryParam("affiliation", "owner,collaborator,organization_member")
                            .queryParam("sort", "updated")
                            .queryParam("per_page", 100)
                            .queryParam("page", currentPage)
                            .build())
                    .retrieve()
                    .body(LIST_MAP);
            if (pageRepos == null || pageRepos.isEmpty()) {
                break;
            }
            all.addAll(pageRepos);
            if (pageRepos.size() < 100) {
                break;
            }
            page++;
        }
        return all;
    }

    @SuppressWarnings("unchecked")
    public List<Map<String, Object>> getRepoTree(String accessToken, String owner, String repo, String branch) {
        Map<String, Object> body = client(accessToken)
                .get()
                .uri(uriBuilder -> uriBuilder
                        .pathSegment("repos", owner, repo, "git", "trees")
                        .path("/" + branch)                // branch names can contain "/"
                        .queryParam("recursive", 1)
                        .build())
                .retrieve()
                .body(MAP);
        if (body == null || !(body.get("tree") instanceof List<?> tree)) {
            return List.of();
        }
        List<Map<String, Object>> files = new ArrayList<>();
        for (Object entry : tree) {
            if (entry instanceof Map<?, ?> item && "blob".equals(item.get("type"))) {
                files.add((Map<String, Object>) item);
            }
        }
        return files;
    }

    public String getFileContent(String accessToken, String owner, String repo, String path) {
        Map<String, Object> body = client(accessToken)
                .get()
                .uri(uriBuilder -> uriBuilder
                        .pathSegment("repos", owner, repo, "contents")
                        .path("/" + path)                  // keep "/" in nested paths like src/App.java
                        .build())
                .retrieve()
                .body(MAP);
        if (body == null) {
            return null;
        }
        Object encoding = body.get("encoding");
        Object content = body.get("content");
        if (content == null) {
            return null;
        }
        if ("base64".equals(String.valueOf(encoding))) {
            String raw = String.valueOf(content).replaceAll("\\s", "");
            byte[] bytes = Base64.getDecoder().decode(raw);
            return new String(bytes, StandardCharsets.UTF_8);
        }
        return String.valueOf(content);
    }
}
