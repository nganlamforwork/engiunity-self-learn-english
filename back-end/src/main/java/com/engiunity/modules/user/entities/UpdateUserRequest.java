package com.engiunity.modules.user.entities;

import lombok.Data;

@Data
public class UpdateUserRequest {
    private String name;
    private UpdateProfileRequest profile;
}
