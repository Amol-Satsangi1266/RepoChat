package com.amolsatsangi.RepoChat.Repository;

import com.amolsatsangi.RepoChat.Entity.Repository;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface RepositoryRepository extends JpaRepository<Repository, UUID> {

    // Most recently pushed first. "nulls last" because Postgres would otherwise put
    // repos without a push date at the top. Ties fall back to A to Z.
    @Query("""
            select r from Repository r
            where r.userId = :userId
            order by r.pushedAt desc nulls last, r.fullName asc
            """)
    List<Repository> findRecentlyPushed(@Param("userId") UUID userId);

    Optional<Repository> findByIdAndUserId(UUID id, UUID userId);

    Optional<Repository> findByUserIdAndGithubRepoId(UUID userId, long githubRepoId);
}
