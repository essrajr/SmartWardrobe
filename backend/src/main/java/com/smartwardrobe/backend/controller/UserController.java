package com.smartwardrobe.backend.controller;

import com.smartwardrobe.backend.dto.ChangePasswordRequest;
import com.smartwardrobe.backend.dto.UpdateProfileRequest;
import com.smartwardrobe.backend.dto.UserProfileResponse;
import com.smartwardrobe.backend.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/me")
    public UserProfileResponse me(Authentication authentication) {
        return userService.getProfile(authentication.getName());
    }

    @PutMapping("/me")
    public UserProfileResponse updateMe(Authentication authentication,
                                        @Valid @RequestBody UpdateProfileRequest req) {
        return userService.updateProfile(authentication.getName(), req);
    }

    @PutMapping("/me/password")
    public ResponseEntity<Void> changePassword(Authentication authentication,
                                               @Valid @RequestBody ChangePasswordRequest req) {
        userService.changePassword(authentication.getName(), req);
        return ResponseEntity.noContent().build();
    }
}
