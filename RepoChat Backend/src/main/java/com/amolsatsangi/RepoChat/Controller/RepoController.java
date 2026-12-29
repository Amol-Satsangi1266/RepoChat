package com.amolsatsangi.RepoChat.Controller;

import com.amolsatsangi.RepoChat.Dto.IndexStatusResponse;
import com.amolsatsangi.RepoChat.Dto.RepositoryResponse;
import com.amolsatsangi.RepoChat.Security.CurrentUser;
import com.amolsatsangi.RepoChat.Service.RepoService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/repos")
@RequiredArgsConstructor
public class RepoController {

    private final RepoService repoService;
    private final CurrentUser currentUser;

    /** Repos already saved for the logged-in user (no GitHub call). */
    @GetMapping
    public List<RepositoryResponse> list() {
        return repoService.listSorted(userId());
    }

    /** Pull the latest repo list from GitHub, save it, and return it. */
    @PostMapping("/sync")
    public List<RepositoryResponse> sync() {
        return repoService.syncAndListRepo(userId());
    }

    @GetMapping("/{repoId}")
    public RepositoryResponse get(@PathVariable UUID repoId) {
        return RepositoryResponse.from(repoService.requireOwned(repoId, userId()));
    }

    @GetMapping("/{repoId}/status")
    public IndexStatusResponse status(@PathVariable UUID repoId) {
        return repoService.status(repoId, userId());
    }

    private UUID userId() {
        return currentUser.require().getUserId();
    }
}
