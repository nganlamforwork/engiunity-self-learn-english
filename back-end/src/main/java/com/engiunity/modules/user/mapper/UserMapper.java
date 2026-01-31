package com.engiunity.modules.user.mapper;

import com.engiunity.modules.admin.dtos.AdminCreateUserRequest;
import com.engiunity.modules.admin.dtos.AdminUpdateUserRequest;
import com.engiunity.modules.auth.dtos.RegisterUserRequest;
import com.engiunity.modules.user.dtos.ProfileDto;
import com.engiunity.modules.user.dtos.UpdateUserRequest;
import com.engiunity.modules.user.dtos.UserDto;
import com.engiunity.modules.user.entities.Profile;
import com.engiunity.modules.user.entities.User;
import org.mapstruct.BeanMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE, nullValuePropertyMappingStrategy = org.mapstruct.NullValuePropertyMappingStrategy.IGNORE)
public interface UserMapper {
    UserDto toDto(User user);

    @BeanMapping(ignoreByDefault = true)
    @Mapping(target = "bio", source = "profile.bio")
    @Mapping(target = "phoneNumber", source = "profile.phoneNumber")
    @Mapping(target = "dateOfBirth", source = "profile.dateOfBirth")
    @Mapping(target = "addresses", source = "profile.addresses")
    @Mapping(target = "avatarUrl", source = "profile.avatarUrl")
    @Mapping(target = "preferences", source = "profile.preferences")
    ProfileDto toProfileDto(User user);

    ProfileDto profileToProfileDto(Profile profile);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "role", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "deletedAt", ignore = true)
    @Mapping(target = "profile", ignore = true)
    User toEntity(RegisterUserRequest request);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "role", source = "role")
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "deletedAt", ignore = true)
    @Mapping(target = "profile", ignore = true)
    User toEntity(AdminCreateUserRequest request);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "email", ignore = true)
    @Mapping(target = "password", ignore = true)
    @Mapping(target = "role", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "deletedAt", ignore = true)
    @Mapping(target = "profile.bio", source = "profile.bio")
    @Mapping(target = "profile.phoneNumber", source = "profile.phoneNumber")
    @Mapping(target = "profile.dateOfBirth", source = "profile.dateOfBirth")
    @Mapping(target = "profile.addresses", source = "profile.addresses")
    @Mapping(target = "profile.avatarUrl", source = "profile.avatarUrl")
    @Mapping(target = "profile.preferences", source = "profile.preferences")
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "updatedBy", ignore = true)
    @Mapping(target = "deletedBy", ignore = true)
    @Mapping(target = "createdBy", ignore = true)
    void update(UpdateUserRequest request, @MappingTarget User user);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "email", ignore = true)
    @Mapping(target = "password", ignore = true)
    @Mapping(target = "role", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "deletedAt", ignore = true)
    @Mapping(target = "profile.bio", source = "profile.bio")
    @Mapping(target = "profile.phoneNumber", source = "profile.phoneNumber")
    @Mapping(target = "profile.dateOfBirth", source = "profile.dateOfBirth")
    @Mapping(target = "profile.addresses", source = "profile.addresses")
    @Mapping(target = "profile.avatarUrl", source = "profile.avatarUrl")
    @Mapping(target = "profile.preferences", source = "profile.preferences")
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "updatedBy", ignore = true)
    @Mapping(target = "deletedBy", ignore = true)
    @Mapping(target = "createdBy", ignore = true)
    void update(AdminUpdateUserRequest request, @MappingTarget User user);

    @org.mapstruct.AfterMapping
    default void linkProfile(@MappingTarget User user) {
        if (user.getProfile() != null) {
            user.getProfile().setUser(user);
            if (user.getProfile().getCreatedBy() == null) {
                user.getProfile().setCreatedBy("SYSTEM");
            }
        }
    }
}
