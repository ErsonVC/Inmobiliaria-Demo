package com.constructora.appointment.dto;

import com.constructora.appointment.entity.User;

public record LoginResponseDTO(
    String token,
    String type,
    Long expiresIn,
    UserInfo user
) {
    public record UserInfo(
        Long id,
        String username,
        String email,
        String fullName,
        User.Role role
    ) {}
}
