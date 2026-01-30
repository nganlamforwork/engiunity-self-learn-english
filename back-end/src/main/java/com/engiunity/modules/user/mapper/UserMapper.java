package com.engiunity.modules.user.mapper;

import com.engiunity.modules.auth.dtos.RegisterUserRequest;
import com.engiunity.modules.user.dtos.UserDto;
import com.engiunity.modules.user.entities.UpdateUserRequest;
import com.engiunity.modules.user.entities.User;

import com.engiunity.modules.user.dtos.ProfileDto;

public interface UserMapper {
    UserDto toDto(User user);

    ProfileDto toProfileDto(User user);

    User toEntity(RegisterUserRequest request);

    void update(UpdateUserRequest request, User user);
}
