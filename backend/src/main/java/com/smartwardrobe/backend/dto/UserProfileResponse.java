package com.smartwardrobe.backend.dto;

import com.smartwardrobe.backend.entity.User;

public record UserProfileResponse(
        Long id,
        String email,
        String firstName,
        String lastName,
        Integer age
) {
    public static UserProfileResponse from(User u) {
        return new UserProfileResponse(u.getId(), u.getEmail(), u.getFirstName(), u.getLastName(), u.getAge());
    }
}
