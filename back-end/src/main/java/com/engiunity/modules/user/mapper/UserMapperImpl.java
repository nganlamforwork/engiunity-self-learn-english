package com.engiunity.modules.user.mapper;

import com.engiunity.modules.auth.dtos.RegisterUserRequest;
import com.engiunity.modules.user.dtos.ProfileDto;
import com.engiunity.modules.user.dtos.UserDto;
import com.engiunity.modules.user.entities.Profile;
import com.engiunity.modules.user.entities.UpdateUserRequest;
import com.engiunity.modules.user.entities.User;
import org.springframework.stereotype.Component;

/**
 * UserMapperImpl handles the conversion between User entities,
 * Profile entities, and their corresponding DTOs.
 */
@Component
public class UserMapperImpl implements UserMapper {

    /**
     * Converts a User entity to a UserDto, including the nested ProfileDto if
     * available.
     */
    @Override
    public UserDto toDto(User user) {
        if (user == null) {
            return null;
        }

        ProfileDto profileDto = toProfileDto(user);

        return new UserDto(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getCreatedAt(),
                user.getRole(),
                profileDto);
    }

    /**
     * Maps the Profile information of a User to a ProfileDto.
     */
    @Override
    public ProfileDto toProfileDto(User user) {
        if (user == null || user.getProfile() == null) {
            return null;
        }

        return ProfileDto.builder()
                .bio(user.getProfile().getBio())
                .phoneNumber(user.getProfile().getPhoneNumber())
                .dateOfBirth(user.getProfile().getDateOfBirth())
                .addresses(user.getProfile().getAddresses())
                .avatarUrl(user.getProfile().getAvatarUrl())
                .preferences(user.getProfile().getPreferences())
                .build();
    }

    /**
     * Converts a Registration request to a User entity and initializes a default
     * Profile.
     */
    @Override
    public User toEntity(RegisterUserRequest request) {
        if (request == null) {
            return null;
        }
        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(request.getPassword())
                .build();

        Profile profile = new Profile();
        profile.setUser(user);
        user.setProfile(profile);

        return user;
    }

    /**
     * Updates an existing User entity and its Profile using the fields provided in
     * the Update request.
     * Only non-null fields from the request are applied.
     */
    @Override
    public void update(UpdateUserRequest request, User user) {
        if (request == null) {
            return;
        }
        if (request.getName() != null) {
            user.setName(request.getName());
        }

        // Ensure Profile exists before updating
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
