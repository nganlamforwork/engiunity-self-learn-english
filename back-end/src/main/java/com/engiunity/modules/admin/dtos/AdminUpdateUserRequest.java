package com.engiunity.modules.admin.dtos;

import com.engiunity.modules.user.entities.Role;
import com.engiunity.modules.user.dtos.UpdateProfileRequest;
import lombok.Data;

@Data
public class AdminUpdateUserRequest {
    private String name;
    private String email;
    private Role role;
    private UpdateProfileRequest profile;
}
