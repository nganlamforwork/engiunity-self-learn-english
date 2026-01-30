package com.engiunity.modules.user;

import com.engiunity.common.dto.ApiError;
import com.engiunity.common.dto.ApiResponse;
import com.engiunity.modules.auth.dtos.ChangePasswordRequest;
import com.engiunity.modules.auth.dtos.RegisterUserRequest;
import com.engiunity.modules.user.entities.Role;
import com.engiunity.modules.user.entities.UpdateUserRequest;
import com.engiunity.modules.user.dtos.UserDto;
import com.engiunity.modules.user.mapper.UserMapper;
import com.engiunity.modules.user.repositories.UserRepository;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import com.engiunity.common.annotations.CurrentUser;
import com.engiunity.common.annotations.RequireRole;
import com.engiunity.modules.user.entities.User;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;

/**
 * UserController handles user-related HTTP requests such as registration,
 * listing, profile updates, password changes, and account deletion.
 */
@RestController
@AllArgsConstructor
@RequestMapping("users")
public class UserController {
    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;

    /**
     * Retrieves all non-deleted users from the database.
     * Supports sorting by 'name' or 'email'.
     */
    @GetMapping
    @RequireRole({ Role.USER, Role.ADMIN })
    public ResponseEntity<ApiResponse<List<UserDto>>> getAllUsers(
            @RequestParam(required = false, defaultValue = "", name = "sort") String sort) {
        if (!Set.of("name", "email").contains(sort)) {
            sort = "name";
        }
        List<UserDto> users = userRepository.findAll(Sort.by(sort))
                .stream()
                .map(userMapper::toDto)
                .toList();
        return ResponseEntity.ok(ApiResponse.success("Users retrieved successfully", users));
    }

    /**
     * Retrieves detailed information of a specific user by ID.
     */
    @GetMapping("/{id}")
    @RequireRole({ Role.USER, Role.ADMIN })
    public ResponseEntity<?> getUser(@PathVariable Long id) {
        var user = userRepository.findById(id).orElse(null);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiError.of("User not found", "USER_NOT_FOUND"));
        }
        return ResponseEntity.ok(ApiResponse.success("User retrieved successfully", userMapper.toDto(user)));
    }

    /**
     * Retrieves only the profile information of a specific user.
     */
    @GetMapping("/{id}/profile")
    @RequireRole({ Role.USER, Role.ADMIN })
    public ResponseEntity<?> getProfile(@PathVariable Long id) {
        var user = userRepository.findById(id).orElse(null);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiError.of("User not found", "USER_NOT_FOUND"));
        }
        return ResponseEntity.ok(ApiResponse.success("Profile retrieved successfully", userMapper.toProfileDto(user)));
    }

    /**
     * Registers a new user and creates an initial profile.
     * Password is encrypted before saving.
     */
    @PostMapping
    public ResponseEntity<?> registerUser(@Valid @RequestBody RegisterUserRequest request,
            UriComponentsBuilder uriBuilder) {
        if (userRepository.existsByEmail(request.getEmail())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiError.of("Email is already registered.", "EMAIL_ALREADY_EXISTS",
                            Map.of("email", "Email is already registered.")));
        }

        var user = userMapper.toEntity(request);
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setRole(Role.USER);
        userRepository.save(user);
        var userDto = userMapper.toDto(user);
        var uri = uriBuilder.path("/users/{id}").buildAndExpand(userDto.getId()).toUri();
        return ResponseEntity.created(uri)
                .body(ApiResponse.success("Registration successful", userDto));
    }

    /**
     * Updates user information. Users can only update their own profile
     * unless they have the ADMIN role.
     */
    @PutMapping("/{id}")
    @RequireRole({ Role.USER, Role.ADMIN })
    public ResponseEntity<?> updateUser(@PathVariable(name = "id") Long id,
            @RequestBody UpdateUserRequest request,
            @CurrentUser User currentUser) {
        var user = userRepository.findById(id).orElse(null);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiError.of("User not found", "USER_NOT_FOUND"));
        }

        // Authorization check: Self or Admin
        if (!Objects.equals(currentUser.getId(), id) && currentUser.getRole() != Role.ADMIN) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiError.of("You are not authorized to update this profile", "FORBIDDEN"));
        }

        userMapper.update(request, user);
        userRepository.save(user);

        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", userMapper.toDto(user)));
    }

    /**
     * Soft deletes a user account. Only Admins can perform this action.
     * Prevents self-deletion.
     */
    @DeleteMapping("/{id}")
    @RequireRole({ Role.ADMIN })
    public ResponseEntity<?> deleteUser(@PathVariable("id") Long id,
            @CurrentUser User currentUser) {
        var user = userRepository.findById(id).orElse(null);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiError.of("User not found", "USER_NOT_FOUND"));
        }

        if (Objects.equals(currentUser.getId(), id)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiError.of("You cannot delete your own account", "SELF_DELETION_FORBIDDEN"));
        }

        userRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.success("User deleted successfully"));
    }

    /**
     * Updates the password for the current user. Requires verification of the old
     * password.
     */
    @PostMapping("/{id}/change-password")
    @RequireRole({ Role.USER, Role.ADMIN })
    public ResponseEntity<?> changePassword(@PathVariable("id") Long id,
            @Valid @RequestBody ChangePasswordRequest request,
            @CurrentUser User currentUser) {
        var user = userRepository.findById(id).orElse(null);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiError.of("User not found", "USER_NOT_FOUND"));
        }

        if (!Objects.equals(currentUser.getId(), id)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiError.of("You are not authorized to change this password", "FORBIDDEN"));
        }

        if (!passwordEncoder.matches(request.getOldPassword(), user.getPassword())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiError.of("Current password is incorrect", "INVALID_CURRENT_PASSWORD"));
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        return ResponseEntity.ok(ApiResponse.success("Password changed successfully"));
    }
}
