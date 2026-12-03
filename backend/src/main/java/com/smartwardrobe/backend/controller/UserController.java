package com.smartwardrobe.backend.controller;

import com.smartwardrobe.backend.entity.User;
import com.smartwardrobe.backend.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestController
public class UserController {

    private final UserRepository userRepository;

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping("/api/users/me")
    public Map<String, Object> me(Authentication authentication) {
        User u = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        return Map.of("id", u.getId(), "email", u.getEmail(),
                "firstName", u.getFirstName(), "lastName", u.getLastName(), "age", u.getAge());
    }
}