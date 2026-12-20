package com.amolsatsangi.RepoChat.Controller;

import com.amolsatsangi.RepoChat.Dto.UserResponse;
import com.amolsatsangi.RepoChat.Security.CurrentUser;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {
    private final CurrentUser currentUser;

    public record LoginUrlResponse(String url) {}

    @GetMapping("/login-url")
    public LoginUrlResponse loginUrl() {
        String url = ServletUriComponentsBuilder.fromCurrentContextPath()
                .path("/oauth2/authorization/github")
                .toUriString();
        return new LoginUrlResponse(url);
    }

    @GetMapping("/me")
    public UserResponse me() {
        return UserResponse.from(currentUser.require());
    }
}
