package com.engiunity.modules.user.dtos;

import lombok.Data;

@Data
public class UpdateUserRequest {
    private String name;
    private String email;
    private UpdateProfileRequest profile;
}
