package com.engiunity.modules.user.mapper;

import com.engiunity.modules.auth.dtos.RegisterUserRequest;
import com.engiunity.modules.user.dtos.ProfileDto;
import com.engiunity.modules.user.dtos.UserDto;
import com.engiunity.modules.user.entities.Profile;
import com.engiunity.modules.user.entities.UpdateUserRequest;
import com.engiunity.modules.user.entities.User;
import org.springframework.stereotype.Component;

@Component
public class UserMapperImpl implements UserMapper {

    @Override
    public UserDto toDto(User user) {
        if (user == null) {
            return null;
        }

        ProfileDto profileDto = null;
        if (user.getProfile() != null) {
            profileDto = ProfileDto.builder()
                    .bio(user.getProfile().getBio())
                    .phoneNumber(user.getProfile().getPhoneNumber())
                    .dateOfBirth(user.getProfile().getDateOfBirth())
                    .addresses(user.getProfile().getAddresses())
                    .avatarUrl(user.getProfile().getAvatarUrl())
                    .preferences(user.getProfile().getPreferences())
                    .build();
        }

        return new UserDto(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getCreatedAt(),
                user.getRole(),
                profileDto);
    }

    @Override
    public User toEntity(RegisterUserRequest request) {
        if (request == null) {
            return null;
        }
        return User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(request.getPassword())
                .build();
    }

    @Override
    public void update(UpdateUserRequest request, User user) {
        if (request == null) {
            return;
        }
        if (request.getName() != null) {
            user.setName(request.getName());
        }

        if (user.getProfile() == null) {
            user.setProfile(new Profile());
            user.getProfile().setUser(user);
        }

        Profile profile = user.getProfile();
        if (request.getBio() != null)
            profile.setBio(request.getBio());
        if (request.getPhoneNumber() != null)
            profile.setPhoneNumber(request.getPhoneNumber());
        if (request.getDateOfBirth() != null)
            profile.setDateOfBirth(request.getDateOfBirth());
        if (request.getAddresses() != null)
            profile.setAddresses(request.getAddresses());
        if (request.getAvatarUrl() != null)
            profile.setAvatarUrl(request.getAvatarUrl());
        if (request.getPreferences() != null)
            profile.setPreferences(request.getPreferences());
    }
}
